import "server-only";
import type { Locale } from "@/i18n/config";
import { computeAccess, type Access } from "@/lib/auth/access";
import { requireSuperadmin } from "@/lib/auth/dal";
import type { LevelCode, PaymentMethod, Profile, Subscription } from "@/lib/auth/types";
import { getPublicSettings } from "@/lib/public-settings";
import { createClient } from "@/lib/supabase/server";

// Every read here runs as the signed-in superadmin, so RLS checks it a second time.

export interface Person extends Profile {
  access: Access;
  subscriptions: Subscription[];
}

const PROFILE_COLUMNS = "id, email, full_name, role, level, teacher_id, locale, blocked, created_at, avatar, phone, photo_path";
const SUBSCRIPTION_COLUMNS = "id, student_id, plan, starts_at, expires_at, notes";

export async function listPeople(lang: Locale): Promise<Person[]> {
  await requireSuperadmin(lang);
  const supabase = await createClient();
  const [profiles, subscriptions, settings] = await Promise.all([
    supabase.from("profiles").select(PROFILE_COLUMNS).order("created_at", { ascending: false }).returns<Profile[]>(),
    supabase.from("subscriptions").select(SUBSCRIPTION_COLUMNS).returns<Subscription[]>(),
    getPublicSettings(),
  ]);
  if (profiles.error) throw new Error(profiles.error.message);
  const byStudent = new Map<string, Subscription[]>();
  for (const sub of subscriptions.data ?? []) {
    byStudent.set(sub.student_id, [...(byStudent.get(sub.student_id) ?? []), sub]);
  }
  return (profiles.data ?? []).map((profile) => {
    const subs = byStudent.get(profile.id) ?? [];
    return { ...profile, subscriptions: subs, access: computeAccess(subs, new Date(), settings.expiryWarningDays) };
  });
}

export async function getPerson(lang: Locale, id: string): Promise<Person | null> {
  await requireSuperadmin(lang);
  const supabase = await createClient();
  const [profile, subscriptions] = await Promise.all([
    supabase.from("profiles").select(PROFILE_COLUMNS).eq("id", id).maybeSingle<Profile>(),
    supabase
      .from("subscriptions")
      .select(SUBSCRIPTION_COLUMNS)
      .eq("student_id", id)
      .order("expires_at", { ascending: false })
      .returns<Subscription[]>(),
  ]);
  if (!profile.data) return null;
  const subs = subscriptions.data ?? [];
  return { ...profile.data, subscriptions: subs, access: computeAccess(subs) };
}

export interface PaymentRow {
  id: string;
  student_id: string;
  amount: number | null;
  currency: string;
  method: PaymentMethod;
  paid_at: string;
  note: string | null;
}

export async function listPayments(lang: Locale, studentId?: string): Promise<PaymentRow[]> {
  await requireSuperadmin(lang);
  const supabase = await createClient();
  let query = supabase
    .from("payments")
    .select("id, student_id, amount, currency, method, paid_at, note")
    .order("paid_at", { ascending: false })
    .limit(100);
  if (studentId) query = query.eq("student_id", studentId);
  const { data } = await query.returns<PaymentRow[]>();
  return data ?? [];
}

export interface LiveClassRow {
  id: string;
  teacher_id: string;
  level: LevelCode;
  title: string;
  starts_at: string;
  duration_min: number;
  max_students: number;
  meet_url: string | null;
  only_my_students: boolean;
}

export async function listLiveClasses(lang: Locale): Promise<LiveClassRow[]> {
  await requireSuperadmin(lang);
  const supabase = await createClient();
  const { data } = await supabase
    .from("live_classes")
    .select("id, teacher_id, level, title, starts_at, duration_min, max_students, meet_url, only_my_students")
    .order("starts_at", { ascending: false })
    .limit(100)
    .returns<LiveClassRow[]>();
  return data ?? [];
}

export interface ActivityRow {
  id: number;
  user_id: string | null;
  email: string | null;
  action: string;
  ip: string | null;
  user_agent: string | null;
  created_at: string;
}

export async function listActivity(lang: Locale, onlyFailed: boolean): Promise<ActivityRow[]> {
  await requireSuperadmin(lang);
  const supabase = await createClient();
  let query = supabase
    .from("activity_log")
    .select("id, user_id, email, action, ip, user_agent, created_at")
    .order("created_at", { ascending: false })
    .limit(onlyFailed ? 50 : 100);
  // Every login attempt is logged for throttling; the readable log shows outcomes only.
  query = onlyFailed ? query.in("action", ["login_failed", "login_throttled"]) : query.neq("action", "login_attempt");
  const { data } = await query.returns<ActivityRow[]>();
  return data ?? [];
}

export interface SessionRow {
  session_id: string;
  user_id: string;
  email: string;
  full_name: string;
  role: Profile["role"];
  created_at: string;
  refreshed_at: string | null;
  user_agent: string | null;
  ip: string | null;
  aal: string | null;
}

export async function listSessions(lang: Locale): Promise<SessionRow[]> {
  await requireSuperadmin(lang);
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_list_sessions");
  if (error) throw new Error(error.message);
  return (data ?? []) as SessionRow[];
}

export async function getSetting(lang: Locale, key: string): Promise<string> {
  await requireSuperadmin(lang);
  const supabase = await createClient();
  const { data } = await supabase.from("app_settings").select("value").eq("key", key).maybeSingle();
  return data?.value ?? "";
}

// ---- Overview dashboard -------------------------------------------------------------

const HOUR_MS = 3_600_000;
const DAY_MS = 86_400_000;
// A class that started this long ago can still be "live now" (longest duration allowed).
const LIVE_LOOKBACK_HOURS = 6;
const UPCOMING_DAYS = 7;

export interface MonthTotal {
  /** First day of the month, UTC. */
  month: string;
  total: number;
}

export interface OverviewExtras {
  /** Currency the totals are in: the one most payments use. */
  currency: string;
  /** True when some payments in the range use another currency (left out of the totals). */
  mixedCurrency: boolean;
  /** Oldest month first; the last one is the current month. */
  months: MonthTotal[];
  liveThisMonth: number;
  /** Classes happening right now (with teacher) and the next 7 days. */
  liveSoon: LiveClassRow[];
}

function monthStart(date: Date, offset = 0): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + offset, 1));
}

/** Monthly income, live classes this month and the classes around now. */
export async function getOverviewExtras(lang: Locale, monthsBack: number): Promise<OverviewExtras> {
  await requireSuperadmin(lang);
  const supabase = await createClient();
  const now = new Date();
  const first = monthStart(now, -(monthsBack - 1));
  const [payments, monthCount, soon] = await Promise.all([
    supabase
      .from("payments")
      .select("amount, currency, paid_at")
      .gte("paid_at", first.toISOString())
      .not("amount", "is", null)
      .returns<Pick<PaymentRow, "amount" | "currency" | "paid_at">[]>(),
    supabase
      .from("live_classes")
      .select("id", { count: "exact", head: true })
      .gte("starts_at", monthStart(now).toISOString())
      .lt("starts_at", monthStart(now, 1).toISOString()),
    supabase
      .from("live_classes")
      .select("id, teacher_id, level, title, starts_at, duration_min, max_students, meet_url, only_my_students")
      .gte("starts_at", new Date(now.getTime() - LIVE_LOOKBACK_HOURS * HOUR_MS).toISOString())
      .lte("starts_at", new Date(now.getTime() + UPCOMING_DAYS * DAY_MS).toISOString())
      .order("starts_at")
      .returns<LiveClassRow[]>(),
  ]);
  if (payments.error) throw new Error(payments.error.message);

  const rows = payments.data ?? [];
  const uses = new Map<string, number>();
  for (const p of rows) uses.set(p.currency, (uses.get(p.currency) ?? 0) + 1);
  const currency = [...uses.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "MAD";

  const months: MonthTotal[] = Array.from({ length: monthsBack }, (_, i) => ({
    month: monthStart(now, i - (monthsBack - 1)).toISOString(),
    total: 0,
  }));
  for (const p of rows) {
    if (p.currency !== currency) continue;
    const paid = new Date(p.paid_at);
    const index = (paid.getUTCFullYear() - first.getUTCFullYear()) * 12 + paid.getUTCMonth() - first.getUTCMonth();
    const slot = months[index];
    if (slot) months[index] = { ...slot, total: slot.total + Number(p.amount ?? 0) };
  }

  return {
    currency,
    mixedCurrency: uses.size > 1,
    months,
    liveThisMonth: monthCount.count ?? 0,
    liveSoon: soon.data ?? [],
  };
}

/** True while the class is on (start <= now < start + duration). */
export function isLiveNow(row: Pick<LiveClassRow, "starts_at" | "duration_min">, now = Date.now()): boolean {
  const start = Date.parse(row.starts_at);
  return start <= now && now < start + row.duration_min * 60_000;
}
