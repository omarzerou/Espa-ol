"use server";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/i18n/config";
import { addMonths } from "@/lib/auth/access";
import { requireSuperadmin } from "@/lib/auth/dal";
import { logActivity } from "@/lib/auth/security";
import { LEVEL_CODES, PAYMENT_METHODS, PLANS, type Subscription } from "@/lib/auth/types";
import { parseClassForm } from "@/lib/live/class-form";
import { parsePhone } from "@/lib/phone";
import { SETTINGS_TAG } from "@/lib/public-settings";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

// Superadmin mutations. Each one checks the role + MFA on the server, validates its input,
// writes as the signed-in user (RLS checks again) and records the action in the security log.

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_MONTHS = 12;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PERMANENT_BAN = "876000h"; // ~100 years

function str(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function oneOf<T extends string>(value: string, allowed: readonly T[]): T | null {
  return (allowed as readonly string[]).includes(value) ? (value as T) : null;
}

async function begin(formData: FormData) {
  const rawLang = str(formData, "lang");
  const lang: Locale = isLocale(rawLang) ? rawLang : DEFAULT_LOCALE;
  const ctx = await requireSuperadmin(lang);
  const back = str(formData, "back");
  const returnTo = back.startsWith(`/${lang}/admin`) && !back.includes("//") ? back : `/${lang}/admin`;
  return { lang, ctx, returnTo, supabase: await createClient() };
}

function finish(lang: Locale, returnTo: string, ok: boolean): never {
  revalidatePath(`/${lang}/admin`, "layout");
  const [path] = returnTo.split("?");
  redirect(`${path}?status=${ok ? "saved" : "error"}`);
}

function targetId(formData: FormData): string | null {
  const id = str(formData, "userId");
  return UUID_RE.test(id) ? id : null;
}

export async function updateRole(formData: FormData) {
  const { lang, ctx, returnTo, supabase } = await begin(formData);
  const userId = targetId(formData);
  const role = oneOf(str(formData, "role"), ["student", "teacher"] as const);
  if (!userId || !role || userId === ctx.userId) finish(lang, returnTo, false);

  const { error } = await supabase.from("profiles").update({ role }).eq("id", userId);
  if (!error && role === "student") {
    // A former teacher keeps no students.
    await supabase.from("profiles").update({ teacher_id: null }).eq("teacher_id", userId);
  }
  await logActivity({ action: "admin_role_changed", userId: ctx.userId, email: ctx.email, meta: { target: userId, role } });
  finish(lang, returnTo, !error);
}

export async function assignTeacher(formData: FormData) {
  const { lang, ctx, returnTo, supabase } = await begin(formData);
  const userId = targetId(formData);
  const teacherRaw = str(formData, "teacherId");
  const teacherId = teacherRaw === "" ? null : UUID_RE.test(teacherRaw) ? teacherRaw : undefined;
  if (!userId || teacherId === undefined) finish(lang, returnTo, false);

  const { error } = await supabase.from("profiles").update({ teacher_id: teacherId }).eq("id", userId);
  await logActivity({ action: "admin_teacher_assigned", userId: ctx.userId, email: ctx.email, meta: { target: userId, teacherId } });
  finish(lang, returnTo, !error);
}

export async function updateLevel(formData: FormData) {
  const { lang, ctx, returnTo, supabase } = await begin(formData);
  const userId = targetId(formData);
  const level = oneOf(str(formData, "level"), LEVEL_CODES);
  if (!userId || !level) finish(lang, returnTo, false);

  const { error } = await supabase.from("profiles").update({ level }).eq("id", userId);
  await logActivity({ action: "admin_level_changed", userId: ctx.userId, email: ctx.email, meta: { target: userId, level } });
  finish(lang, returnTo, !error);
}

export async function setBlocked(formData: FormData) {
  const { lang, ctx, returnTo, supabase } = await begin(formData);
  const userId = targetId(formData);
  const blocked = str(formData, "blocked") === "true";
  if (!userId || userId === ctx.userId) finish(lang, returnTo, false);

  const { error } = await supabase.from("profiles").update({ blocked }).eq("id", userId);
  if (!error) {
    // Blocking also bans the auth account and closes every open session.
    await createAdminClient().auth.admin.updateUserById(userId, { ban_duration: blocked ? PERMANENT_BAN : "none" });
    if (blocked) await supabase.rpc("admin_revoke_user_sessions", { target_user: userId });
  }
  await logActivity({ action: blocked ? "admin_user_blocked" : "admin_user_unblocked", userId: ctx.userId, email: ctx.email, meta: { target: userId } });
  finish(lang, returnTo, !error);
}

// A new plan replaces the old one from its start date: plans that would still run after it are
// cut there, and plans that had not started yet are removed. History is kept.
async function endPlansFrom(supabase: Awaited<ReturnType<typeof createClient>>, userId: string, from: Date) {
  const fromIso = from.toISOString();
  const { error: cutError } = await supabase
    .from("subscriptions")
    .update({ expires_at: fromIso })
    .eq("student_id", userId)
    .lt("starts_at", fromIso)
    .gt("expires_at", fromIso);
  const { error: dropError } = await supabase
    .from("subscriptions")
    .delete()
    .eq("student_id", userId)
    .gte("starts_at", fromIso);
  return cutError ?? dropError;
}

export async function activatePlan(formData: FormData) {
  const { lang, ctx, returnTo, supabase } = await begin(formData);
  const userId = targetId(formData);
  const plan = oneOf(str(formData, "plan"), PLANS);
  const startRaw = str(formData, "startsAt");
  const months = Number.parseInt(str(formData, "months") || "1", 10);
  if (!userId || !plan || !DATE_RE.test(startRaw) || !(months >= 1 && months <= MAX_MONTHS)) finish(lang, returnTo, false);

  const startsAt = new Date(`${startRaw}T00:00:00Z`);
  // Starting today means starting now, so access opens immediately.
  const effectiveStart = startRaw === new Date().toISOString().slice(0, 10) ? new Date() : startsAt;
  const endError = await endPlansFrom(supabase, userId, effectiveStart);
  if (endError) finish(lang, returnTo, false);
  const { error } = await supabase.from("subscriptions").insert({
    student_id: userId,
    plan,
    starts_at: effectiveStart.toISOString(),
    expires_at: addMonths(startsAt, months).toISOString(),
    activated_by: ctx.userId,
    notes: str(formData, "notes").slice(0, 300) || null,
  });
  // Optional: the payment that paid for it, in the same step.
  let paymentError: unknown = null;
  if (!error && formData.get("alsoPayment") === "on") {
    const payment = parsePayment(formData);
    paymentError = payment
      ? (await supabase.from("payments").insert({ ...payment, student_id: userId, paid_at: effectiveStart.toISOString(), recorded_by: ctx.userId })).error
      : "invalid payment";
  }
  await logActivity({ action: "admin_plan_activated", userId: ctx.userId, email: ctx.email, meta: { target: userId, plan, months, startsAt: startRaw, payment: formData.get("alsoPayment") === "on" } });
  finish(lang, returnTo, !error && !paymentError);
}

// Renew one month: the current plan is extended in place (so the student sees the new end date
// at once). If there is no current plan, the last plan starts again today for one month.
export async function renewPlan(formData: FormData) {
  const { lang, ctx, returnTo, supabase } = await begin(formData);
  const userId = targetId(formData);
  if (!userId) finish(lang, returnTo, false);

  const { data: subs } = await supabase
    .from("subscriptions")
    .select("id, student_id, plan, starts_at, expires_at, notes")
    .eq("student_id", userId)
    .order("starts_at", { ascending: false })
    .returns<Subscription[]>();
  const now = Date.now();
  const current = (subs ?? []).find((s) => Date.parse(s.starts_at) <= now && Date.parse(s.expires_at) > now);
  const last = current ?? subs?.[0];
  if (!last) finish(lang, returnTo, false);

  const { error } = current
    ? await supabase
        .from("subscriptions")
        .update({ expires_at: addMonths(new Date(current.expires_at), 1).toISOString() })
        .eq("id", current.id)
    : await supabase.from("subscriptions").insert({
        student_id: userId,
        plan: last.plan,
        starts_at: new Date(now).toISOString(),
        expires_at: addMonths(new Date(now), 1).toISOString(),
        activated_by: ctx.userId,
        notes: "renewal",
      });
  await logActivity({ action: "admin_plan_renewed", userId: ctx.userId, email: ctx.email, meta: { target: userId, plan: last.plan } });
  finish(lang, returnTo, !error);
}

// Ends the current plan now (stopped paying). Progress is kept; access stops at once.
export async function removePlan(formData: FormData) {
  const { lang, ctx, returnTo, supabase } = await begin(formData);
  const userId = targetId(formData);
  if (!userId) finish(lang, returnTo, false);
  const error = await endPlansFrom(supabase, userId, new Date());
  await logActivity({ action: "admin_plan_removed", userId: ctx.userId, email: ctx.email, meta: { target: userId } });
  finish(lang, returnTo, !error);
}

// Amount (optional), currency, method and note of a payment form, or null if invalid.
function parsePayment(formData: FormData) {
  const method = oneOf(str(formData, "method"), PAYMENT_METHODS);
  const amountRaw = str(formData, "amount").replace(",", ".");
  const amount = amountRaw === "" ? null : Number(amountRaw);
  const currency = str(formData, "currency").toUpperCase() || "MAD";
  const amountOk = amount === null || (Number.isFinite(amount) && amount >= 0 && amount < 1_000_000);
  if (!method || !amountOk || !/^[A-Z]{3}$/.test(currency)) return null;
  return { amount, currency, method, note: str(formData, "note").slice(0, 300) || null };
}

export async function recordPayment(formData: FormData) {
  const { lang, ctx, returnTo, supabase } = await begin(formData);
  const userId = targetId(formData);
  const payment = parsePayment(formData);
  const paidRaw = str(formData, "paidAt");
  if (!userId || !payment || !DATE_RE.test(paidRaw)) finish(lang, returnTo, false);

  const { error } = await supabase.from("payments").insert({
    ...payment,
    student_id: userId,
    paid_at: new Date(`${paidRaw}T12:00:00Z`).toISOString(),
    recorded_by: ctx.userId,
  });
  await logActivity({ action: "admin_payment_recorded", userId: ctx.userId, email: ctx.email, meta: { target: userId, method: payment.method } });
  finish(lang, returnTo, !error);
}

// WhatsApp number of any account (digits with country code; empty clears it).
export async function updatePhone(formData: FormData) {
  const { lang, ctx, returnTo, supabase } = await begin(formData);
  const userId = targetId(formData);
  const phone = parsePhone(str(formData, "phone"));
  if (!userId || phone === null) finish(lang, returnTo, false);

  const { error } = await supabase.from("profiles").update({ phone: phone || null }).eq("id", userId);
  await logActivity({ action: "admin_phone_changed", userId: ctx.userId, email: ctx.email, meta: { target: userId } });
  finish(lang, returnTo, !error);
}

// Live classes of any teacher (Admin > Live classes).
async function liveTeacherId(supabase: Awaited<ReturnType<typeof createClient>>, raw: string): Promise<string | null> {
  if (!UUID_RE.test(raw)) return null;
  const { data } = await supabase.from("profiles").select("role").eq("id", raw).maybeSingle();
  return data?.role === "teacher" ? raw : null;
}

export async function saveLiveClassAdmin(formData: FormData) {
  const { lang, ctx, returnTo, supabase } = await begin(formData);
  const classId = str(formData, "classId");
  const fields = await parseClassForm(formData);
  const teacherId = await liveTeacherId(supabase, str(formData, "teacherId"));
  if (!fields || !teacherId || (classId !== "" && !UUID_RE.test(classId))) finish(lang, returnTo, false);

  const row = { ...fields, teacher_id: teacherId };
  const { error } = classId
    ? await supabase.from("live_classes").update(row).eq("id", classId)
    : await supabase.from("live_classes").insert(row);
  await logActivity({ action: classId ? "admin_live_updated" : "admin_live_created", userId: ctx.userId, email: ctx.email, meta: { classId, teacherId } });
  revalidatePath(`/${lang}/teacher`, "layout");
  revalidatePath(`/${lang}/app`, "layout");
  finish(lang, returnTo, !error);
}

export async function deleteLiveClassAdmin(formData: FormData) {
  const { lang, ctx, returnTo, supabase } = await begin(formData);
  const classId = str(formData, "classId");
  if (!UUID_RE.test(classId)) finish(lang, returnTo, false);
  const { error } = await supabase.from("live_classes").delete().eq("id", classId);
  await logActivity({ action: "admin_live_deleted", userId: ctx.userId, email: ctx.email, meta: { classId } });
  revalidatePath(`/${lang}/teacher`, "layout");
  revalidatePath(`/${lang}/app`, "layout");
  finish(lang, returnTo, !error);
}

export async function revokeSession(formData: FormData) {
  const { lang, ctx, returnTo, supabase } = await begin(formData);
  const sessionId = str(formData, "sessionId");
  const userId = targetId(formData);
  let error: unknown = null;
  if (UUID_RE.test(sessionId)) {
    ({ error } = await supabase.rpc("admin_revoke_session", { target_session: sessionId }));
  } else if (userId) {
    ({ error } = await supabase.rpc("admin_revoke_user_sessions", { target_user: userId }));
  } else {
    finish(lang, returnTo, false);
  }
  await logActivity({ action: "admin_session_revoked", userId: ctx.userId, email: ctx.email, meta: { sessionId, target: userId } });
  finish(lang, returnTo, !error);
}

function httpsOrEmpty(value: string): string | null {
  if (value === "") return "";
  try {
    return new URL(value).protocol === "https:" ? value : null;
  } catch {
    return null;
  }
}

function intInRange(value: string, min: number, max: number): string | null {
  const n = Number.parseInt(value, 10);
  return /^\d+$/.test(value) && n >= min && n <= max ? String(n) : null;
}

// Every setting of Admin > Settings. Invalid values reject the whole form.
export async function saveSettings(formData: FormData) {
  const { lang, ctx, returnTo, supabase } = await begin(formData);
  const whatsapp = str(formData, "whatsapp").replace(/[\s+\-()]/g, "");
  const email = str(formData, "contactEmail");
  const values: Record<string, string | null> = {
    whatsapp_number: whatsapp === "" || /^\d{8,15}$/.test(whatsapp) ? whatsapp : null,
    contact_email: email === "" || (EMAIL_RE.test(email) && email.length <= 200) ? email : null,
    instagram_url: httpsOrEmpty(str(formData, "instagramUrl")),
    tiktok_url: httpsOrEmpty(str(formData, "tiktokUrl")),
    youtube_url: httpsOrEmpty(str(formData, "youtubeUrl")),
    expiry_warning_days: intInRange(str(formData, "expiryWarningDays"), 0, 30),
    live_max_students: intInRange(str(formData, "liveMaxStudents"), 1, 50),
    teachers_edit_lessons: formData.get("teachersEditLessons") === "on" ? "true" : "false",
    maintenance_mode: formData.get("maintenance") === "on" ? "true" : "false",
    maintenance_message: str(formData, "maintenanceMessage").slice(0, 500),
  };
  if (Object.values(values).some((v) => v === null)) finish(lang, returnTo, false);

  const now = new Date().toISOString();
  let ok = true;
  for (const [key, value] of Object.entries(values)) {
    const { error } = await supabase
      .from("app_settings")
      .update({ value: value ?? "", updated_at: now, updated_by: ctx.userId })
      .eq("key", key);
    ok = ok && !error;
  }
  await logActivity({ action: "admin_settings_saved", userId: ctx.userId, email: ctx.email, meta: { keys: Object.keys(values) } });
  updateTag(SETTINGS_TAG);
  revalidatePath(`/${lang}`, "layout");
  finish(lang, returnTo, ok);
}

const MIN_PASSWORD = 8;
const MAX_PASSWORD = 72;

function validPassword(password: string): boolean {
  return password.length >= MIN_PASSWORD && password.length <= MAX_PASSWORD;
}

// Creates an account for someone who wrote on WhatsApp: email already confirmed, so she can log
// in at once. Only student or teacher; the superadmin role is never created from the app.
export async function createAccount(formData: FormData) {
  const { lang, ctx, supabase } = await begin(formData);
  const newPage = `/${lang}/admin/users/new`;
  const fullName = str(formData, "fullName").slice(0, 120);
  const email = str(formData, "email").toLowerCase();
  const password = String(formData.get("password") ?? "");
  const role = oneOf(str(formData, "role"), ["student", "teacher"] as const);
  const level = oneOf(str(formData, "level"), LEVEL_CODES);
  const teacherRaw = str(formData, "teacherId");
  const plan = str(formData, "plan") === "" ? null : oneOf(str(formData, "plan"), PLANS);
  const months = Number.parseInt(str(formData, "months") || "1", 10);
  const startRaw = str(formData, "startsAt");
  const teacherOk = teacherRaw === "" || UUID_RE.test(teacherRaw);
  // Every student account starts with a paid plan; teachers have none.
  const planOk = role === "teacher" || (plan !== null && DATE_RE.test(startRaw) && months >= 1 && months <= MAX_MONTHS);
  if (!fullName || !EMAIL_RE.test(email) || !validPassword(password) || !role || !level || !teacherOk || !planOk) {
    redirect(`${newPage}?status=error`);
  }

  const { data, error } = await createAdminClient().auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName, locale: lang },
  });
  if (error || !data.user) {
    redirect(`${newPage}?status=${error?.code === "email_exists" ? "exists" : "error"}`);
  }
  const userId = data.user.id;

  // The database trigger created a student profile; set the rest as the superadmin (RLS applies).
  const { error: profileError } = await supabase
    .from("profiles")
    .update({ role, level, teacher_id: role === "student" && teacherRaw ? teacherRaw : null })
    .eq("id", userId);
  let planError: unknown = null;
  if (role === "student" && plan) {
    const startsAt = new Date(`${startRaw}T00:00:00Z`);
    const effectiveStart = startRaw === new Date().toISOString().slice(0, 10) ? new Date() : startsAt;
    ({ error: planError } = await supabase.from("subscriptions").insert({
      student_id: userId,
      plan,
      starts_at: effectiveStart.toISOString(),
      expires_at: addMonths(startsAt, months).toISOString(),
      activated_by: ctx.userId,
    }));
  }
  await logActivity({ action: "admin_account_created", userId: ctx.userId, email: ctx.email, meta: { target: userId, role, plan } });
  revalidatePath(`/${lang}/admin`, "layout");
  redirect(`/${lang}/admin/users/${userId}?status=${profileError || planError ? "error" : "saved"}`);
}

// Sets a new password for someone who forgot hers (the superadmin tells it to her by WhatsApp).
// All her open sessions are closed.
export async function setAccountPassword(formData: FormData) {
  const { lang, ctx, returnTo, supabase } = await begin(formData);
  const userId = targetId(formData);
  const password = String(formData.get("password") ?? "");
  if (!userId || userId === ctx.userId || !validPassword(password)) finish(lang, returnTo, false);

  // Only accounts the superadmin can see (RLS) and never another superadmin.
  const { data: target } = await supabase.from("profiles").select("role").eq("id", userId).maybeSingle();
  if (!target || target.role === "superadmin") finish(lang, returnTo, false);

  const { error } = await createAdminClient().auth.admin.updateUserById(userId, { password });
  if (!error) await supabase.rpc("admin_revoke_user_sessions", { target_user: userId });
  await logActivity({ action: "admin_password_set", userId: ctx.userId, email: ctx.email, meta: { target: userId } });
  finish(lang, returnTo, !error);
}
