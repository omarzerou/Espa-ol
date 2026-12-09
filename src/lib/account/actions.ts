"use server";
import { createClient as createPlainClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { randomUUID } from "node:crypto";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/i18n/config";
import { homePathFor, requireUser } from "@/lib/auth/dal";
import { logActivity } from "@/lib/auth/security";
import { createAdminClient } from "@/lib/supabase/admin";
import { isWebp, MAX_PHOTO_BYTES, PHOTO_BUCKET } from "./photo";
import { parsePhone } from "@/lib/phone";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

const MIN_PASSWORD = 8;
const MAX_PASSWORD = 72;
const MAX_NAME = 80;

function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

async function begin(formData: FormData) {
  const raw = field(formData, "lang");
  const lang: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const ctx = await requireUser(lang);
  return { lang, ctx, accountPath: `${homePathFor(lang, ctx.profile.role)}/account` };
}

// Name, phone and interface language (stickers are retired: the avatar is the photo or initials) of the signed-in user (columns the profile guard allows).
export async function updateMyProfile(formData: FormData): Promise<void> {
  const { lang, ctx } = await begin(formData);
  const name = field(formData, "fullName").trim().slice(0, MAX_NAME);
  const localeRaw = field(formData, "locale");
  const locale: Locale = isLocale(localeRaw) ? localeRaw : lang;
  const phone = parsePhone(field(formData, "phone"));
  if (phone === null) redirect(`${homePathFor(lang, ctx.profile.role)}/account?status=phone`);

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ full_name: name || ctx.profile.full_name, avatar: null, locale, phone: phone || null })
    .eq("id", ctx.userId);
  if (error) console.error("profile update failed:", error.code);
  await logActivity({ action: "profile_updated", userId: ctx.userId, email: ctx.email });
  revalidatePath(`/${locale}`, "layout");
  redirect(`${homePathFor(locale, ctx.profile.role)}/account?status=${error ? "error" : "saved"}`);
}

// Asks for the current password before setting a new one. The check uses a throwaway client
// that keeps no session, so the browser session is not replaced.
export async function changeMyPassword(formData: FormData): Promise<void> {
  const { ctx, accountPath } = await begin(formData);
  const current = field(formData, "current");
  const next = field(formData, "password");
  if (next.length < MIN_PASSWORD || next.length > MAX_PASSWORD || next !== field(formData, "confirm")) {
    redirect(`${accountPath}?status=passwordShort#password`);
  }

  const probe = createPlainClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { error: wrong } = await probe.auth.signInWithPassword({ email: ctx.email, password: current });
  if (wrong) {
    await logActivity({ action: "password_change_denied", userId: ctx.userId, email: ctx.email });
    redirect(`${accountPath}?status=wrongPassword#password`);
  }
  await probe.auth.signOut({ scope: "local" });

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: next });
  if (error) console.error("password change failed:", error.code);
  await logActivity({ action: "password_changed", userId: ctx.userId, email: ctx.email });
  redirect(`${accountPath}?status=${error ? "error" : "passwordChanged"}#password`);
}

// Ends every session of this user (all devices), then back to the login page.
export async function signOutEverywhere(formData: FormData): Promise<void> {
  const { lang, ctx } = await begin(formData);
  const supabase = await createClient();
  await logActivity({ action: "logout_all", userId: ctx.userId, email: ctx.email });
  await supabase.auth.signOut({ scope: "global" });
  redirect(`/${lang}/login`);
}

// Profile photo. The browser crops and shrinks it to a small WebP (which also drops the camera's
// location data); the server checks size and format, stores it in a private bucket under her
// own id and only then points her profile at it. Only this action writes photo_path.
export async function uploadMyPhoto(formData: FormData): Promise<void> {
  const { ctx, accountPath } = await begin(formData);
  const file = formData.get("photo");
  if (!(file instanceof File) || file.size === 0 || file.size > MAX_PHOTO_BYTES) redirect(`${accountPath}?status=photo`);
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!isWebp(bytes)) redirect(`${accountPath}?status=photo`);

  const admin = createAdminClient();
  const path = `${ctx.userId}/${randomUUID()}.webp`;
  const { error: uploadError } = await admin.storage.from(PHOTO_BUCKET).upload(path, bytes, { contentType: "image/webp" });
  if (uploadError) {
    console.error("photo upload failed:", uploadError.message);
    redirect(`${accountPath}?status=error`);
  }
  const { error } = await admin.from("profiles").update({ photo_path: path, avatar: null }).eq("id", ctx.userId);
  if (error) {
    await admin.storage.from(PHOTO_BUCKET).remove([path]);
    redirect(`${accountPath}?status=error`);
  }
  if (ctx.profile.photo_path) await admin.storage.from(PHOTO_BUCKET).remove([ctx.profile.photo_path]);
  await logActivity({ action: "photo_updated", userId: ctx.userId, email: ctx.email });
  revalidatePath("/", "layout");
  redirect(`${accountPath}?status=saved`);
}

export async function removeMyPhoto(formData: FormData): Promise<void> {
  const { ctx, accountPath } = await begin(formData);
  if (ctx.profile.photo_path) {
    const admin = createAdminClient();
    await admin.from("profiles").update({ photo_path: null }).eq("id", ctx.userId);
    await admin.storage.from(PHOTO_BUCKET).remove([ctx.profile.photo_path]);
  }
  revalidatePath("/", "layout");
  redirect(`${accountPath}?status=saved`);
}

