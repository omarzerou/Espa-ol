"use server";
import { redirect } from "next/navigation";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/i18n/config";
import type { AuthErrorKey } from "@/i18n/app/auth-copy";
import { createClient } from "@/lib/supabase/server";
import { homePathFor } from "./dal";
import { ensureSuperadminRole, isLoginThrottled, logActivity, usedRecoveryLinkRecently } from "./security";

export interface AuthFormState {
  error?: AuthErrorKey;
  done?: boolean;
  email?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_PASSWORD = 8;
const MAX_PASSWORD = 72;

function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function langOf(formData: FormData): Locale {
  const lang = field(formData, "lang");
  return isLocale(lang) ? lang : DEFAULT_LOCALE;
}

function siteOrigin(): string {
  return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}

// Only same-site paths inside the language prefix are accepted as "next" (no open redirects).
function safeNext(lang: Locale, next: string): string | null {
  return next.startsWith(`/${lang}/`) && !next.startsWith("//") && !next.includes("\\") ? next : null;
}

export async function signIn(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const lang = langOf(formData);
  const email = field(formData, "email").trim().toLowerCase();
  const password = field(formData, "password");
  if (!EMAIL_RE.test(email)) return { error: "emailInvalid", email };
  if (!password || password.length > MAX_PASSWORD) return { error: "invalid", email };

  if (await isLoginThrottled(email)) {
    await logActivity({ action: "login_throttled", email });
    return { error: "throttled", email };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) {
    await logActivity({ action: "login_failed", email, meta: { code: error?.code ?? "unknown" } });
    return { error: error?.code === "email_not_confirmed" ? "unconfirmed" : "invalid", email };
  }

  const { data: profile } = await supabase.from("profiles").select("role, blocked").eq("id", data.user.id).single();
  if (!profile || profile.blocked) {
    await logActivity({ action: "login_blocked", userId: data.user.id, email });
    await supabase.auth.signOut();
    return { error: "blocked", email };
  }

  await ensureSuperadminRole(data.user);
  await logActivity({ action: "login_success", userId: data.user.id, email });

  const { data: fresh } = await supabase.from("profiles").select("role").eq("id", data.user.id).single();
  redirect(safeNext(lang, field(formData, "next")) ?? homePathFor(lang, fresh?.role ?? "student"));
}

export async function signUp(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const lang = langOf(formData);
  const fullName = field(formData, "fullName").trim().slice(0, 120);
  const email = field(formData, "email").trim().toLowerCase();
  const password = field(formData, "password");
  if (!fullName) return { error: "nameRequired", email };
  if (!EMAIL_RE.test(email)) return { error: "emailInvalid", email };
  if (password.length < MIN_PASSWORD || password.length > MAX_PASSWORD) return { error: "passwordShort", email };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      // Role is never taken from here: the database always creates a student.
      data: { full_name: fullName, locale: lang },
      emailRedirectTo: `${siteOrigin()}/${lang}/auth/callback`,
    },
  });
  if (error) {
    if (error.code === "user_already_exists") return { error: "exists", email };
    if (error.code === "weak_password") return { error: "passwordShort", email };
    console.error("signUp failed:", error.code, error.message);
    return { error: "generic", email };
  }
  await logActivity({ action: "signup", userId: data.user?.id ?? null, email });

  // With email confirmation on there is no session yet: ask the user to check their inbox.
  if (!data.session) return { done: true, email };
  redirect(`/${lang}/app`);
}

export async function requestPasswordReset(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const lang = langOf(formData);
  const email = field(formData, "email").trim().toLowerCase();
  if (!EMAIL_RE.test(email)) return { error: "emailInvalid", email };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteOrigin()}/${lang}/auth/callback?next=/${lang}/reset-password`,
  });
  if (error) console.error("resetPasswordForEmail failed:", error.code);
  await logActivity({ action: "password_reset_requested", email });
  // Same answer whether or not the email exists, so accounts cannot be discovered.
  return { done: true, email };
}

export async function updatePassword(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const lang = langOf(formData);
  const password = field(formData, "password");
  if (password.length < MIN_PASSWORD || password.length > MAX_PASSWORD) return { error: "passwordShort" };
  if (password !== field(formData, "confirm")) return { error: "passwordMismatch" };

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return { error: "link" };
  // Without the old password, only right after opening a reset link from her email; a session
  // alone (for example a stolen cookie) must not be enough to take over the account.
  if (!(await usedRecoveryLinkRecently(userData.user.id))) return { error: "link" };
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    if (error.code === "same_password" || error.code === "weak_password") return { error: "passwordShort" };
    console.error("updateUser failed:", error.code);
    return { error: "generic" };
  }
  await logActivity({ action: "password_changed", userId: userData.user.id, email: userData.user.email });
  redirect(`/${lang}/app`);
}

export async function signOut(formData: FormData): Promise<void> {
  const lang = langOf(formData);
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (data.user) await logActivity({ action: "logout", userId: data.user.id, email: data.user.email });
  await supabase.auth.signOut();
  redirect(`/${lang}/login`);
}
