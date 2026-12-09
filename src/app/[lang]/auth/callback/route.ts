import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LOCALE, isLocale } from "@/i18n/config";
import { ensureSuperadminRole, logActivity } from "@/lib/auth/security";
import { createClient } from "@/lib/supabase/server";

// Landing point of the links in Supabase emails (confirm sign-up, reset password).
// Exchanges the one-time code for a session, then sends the user on.
export async function GET(request: NextRequest, ctx: RouteContext<"/[lang]/auth/callback">) {
  const { lang: rawLang } = await ctx.params;
  const lang = isLocale(rawLang) ? rawLang : DEFAULT_LOCALE;
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "";
  const target = next.startsWith(`/${lang}/`) && !next.startsWith("//") ? next : `/${lang}/app`;

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && data.user) {
      await ensureSuperadminRole(data.user);
      // A reset-password link is what allows setting a new password without the old one.
      const recovery = target.startsWith(`/${lang}/reset-password`);
      await logActivity({ action: recovery ? "recovery_link_used" : "email_link_used", userId: data.user.id, email: data.user.email });
      return NextResponse.redirect(`${origin}${target}`);
    }
  }
  return NextResponse.redirect(`${origin}/${lang}/login?error=link`);
}
