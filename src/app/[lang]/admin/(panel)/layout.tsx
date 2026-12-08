import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell/app-shell";
import type { NavItem } from "@/components/app-shell/nav-links";
import { isLocale, type Locale } from "@/i18n/config";
import { ADMIN_COPY } from "@/i18n/app/admin-copy";
import { CONTENT_COPY } from "@/i18n/app/content-copy";
import { requireSuperadmin } from "@/lib/auth/dal";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

export const metadata: Metadata = { robots: { index: false, follow: false } };

// Everything under /[lang]/admin (except /mfa) sits behind this gate: superadmin role + MFA session.
// Cloudflare Access will protect the same /admin path at deploy time.
export default async function AdminLayout({ children, params }: LayoutProps<"/[lang]/admin">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <Suspense fallback={<div className="min-h-dvh bg-canvas" />}>
      <AdminShell lang={lang}>{children}</AdminShell>
    </Suspense>
  );
}

async function AdminShell({ lang, children }: { lang: Locale; children: ReactNode }) {
  const ctx = await requireSuperadmin(lang);
  const copy = ADMIN_COPY[lang].nav;
  const root = `/${lang}/admin`;
  const nav: NavItem[] = [
    { href: root, label: copy.overview, icon: "home", exact: true },
    { href: `${root}/users`, label: copy.users, icon: "users" },
    { href: `${root}/teachers`, label: copy.teachers, icon: "teacher" },
    { href: `${root}/content`, label: CONTENT_COPY[lang].nav, icon: "layers" },
    { href: `${root}/site`, label: CONTENT_COPY[lang].site, icon: "globe" },
    { href: `${root}/payments`, label: copy.payments, icon: "payments" },
    { href: `${root}/live`, label: copy.live, icon: "live" },
    { href: `${root}/security`, label: copy.security, icon: "shield" },
    { href: `${root}/settings`, label: copy.settings, icon: "settings" },
  ];
  return (
    <AppShell
      lang={lang}
      area={ADMIN_COPY[lang].area}
      nav={nav}
      user={{ name: ctx.profile.full_name || ctx.email, email: ctx.email, avatar: ctx.profile.avatar }}
      homeHref={root}
      accountHref={`${root}/account`}
    >
      <div className="mx-auto w-full max-w-5xl">{children}</div>
    </AppShell>
  );
}
