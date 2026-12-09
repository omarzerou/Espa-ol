import "server-only";
import { cache } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import type { Locale } from "@/i18n/config";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "./types";

export interface AuthContext {
  userId: string;
  email: string;
  aal: "aal1" | "aal2";
  profile: Profile;
}

// Data Access Layer: the one place that reads the session. Cached for the length of a request.
// Everything behind it is per-request (it also reads the clock for plan dates), so io() keeps it
// out of the prerendered shell.
export const getAuthContext = cache(async (): Promise<AuthContext | null> => {
  await io();
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (error || !claims?.sub) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, email, full_name, role, level, teacher_id, locale, blocked, created_at, avatar, phone, photo_path")
    .eq("id", claims.sub)
    .single<Profile>();
  if (!profile) return null;

  return {
    userId: claims.sub,
    email: String(claims.email ?? profile.email),
    aal: claims.aal === "aal2" ? "aal2" : "aal1",
    profile,
  };
});

export async function requireUser(lang: Locale): Promise<AuthContext> {
  const ctx = await getAuthContext();
  if (!ctx) redirect(`/${lang}/login`);
  if (ctx.profile.blocked) redirect(`/${lang}/login?error=blocked`);
  return ctx;
}

// The admin area needs the superadmin role AND a session verified with the authenticator app.
export async function requireSuperadmin(lang: Locale): Promise<AuthContext> {
  const ctx = await requireUser(lang);
  if (ctx.profile.role !== "superadmin") redirect(`/${lang}/app`);
  if (ctx.aal !== "aal2") redirect(`/${lang}/admin/mfa`);
  return ctx;
}

export function homePathFor(lang: Locale, role: Profile["role"]): string {
  if (role === "superadmin") return `/${lang}/admin`;
  if (role === "teacher") return `/${lang}/teacher`;
  return `/${lang}/app`;
}
