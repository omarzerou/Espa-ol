import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LOCALE, LOCALES } from "@/i18n/config";
import { updateSession } from "@/lib/supabase/proxy";

// Private areas: without a session they send people to the login page.
const PROTECTED = /^\/(ar|es)\/(app|admin|teacher)(\/|$)/;
// Pages that need a fresh auth cookie but are open to everyone.
const AUTH_PAGES = /^\/(ar|es)\/(login|register|forgot-password|reset-password|auth)(\/|$)/;

// Next internals, API routes and any file with an extension.
const SKIP = /^\/(_next|api)(\/|$)|\.[^/]+$/;

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  // Static files and internals pass straight through (the regex matcher form was not matching in Next 16.5).
  if (SKIP.test(pathname)) return;
  const hasLocale = LOCALES.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );

  // Without a language in the URL (/ar or /es), send people to the Arabic version.
  if (!hasLocale) {
    request.nextUrl.pathname = `/${DEFAULT_LOCALE}${pathname}`;
    return NextResponse.redirect(request.nextUrl);
  }

  const isProtected = PROTECTED.test(pathname);
  if (!isProtected && !AUTH_PAGES.test(pathname)) return;

  const { response, isSignedIn } = await updateSession(request);
  if (isProtected && !isSignedIn) {
    const lang = pathname.split("/")[1];
    const url = request.nextUrl.clone();
    url.pathname = `/${lang}/login`;
    url.search = `?next=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(url);
  }
  return response;
}

export const config = {
  matcher: ["/:path*"],
};
