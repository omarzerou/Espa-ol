import { Suspense, type ReactNode } from "react";
import { signedPhotoUrl } from "@/lib/account/photo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminRail, type AdminNavItem } from "@/components/admin/admin-rail";
import { AdminBackdrop } from "@/components/admin/ui";
import { SITE_CONFIG } from "@/config/site";
import { isLocale, type Locale } from "@/i18n/config";
import { ACCOUNT_COPY } from "@/i18n/app/account-copy";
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
    <Suspense fallback={<div className="min-h-dvh bg-[#fbf1f5]" />}>
      <AdminShell lang={lang}>{children}</AdminShell>
    </Suspense>
  );
}

// Admin V1 layout: its own floating glass rail (not the shared AppShell) over the backdrop.
async function AdminShell({ lang, children }: { lang: Locale; children: ReactNode }) {
  const ctx = await requireSuperadmin(lang);
  const admin = ADMIN_COPY[lang];
  const copy = admin.nav;
  const menu = ACCOUNT_COPY[lang].menu;
  const root = `/${lang}/admin`;
  const nav: AdminNavItem[] = [
    { href: root, label: copy.overview, icon: "grid", exact: true },
    { href: `${root}/users`, label: copy.users, icon: "users" },
    { href: `${root}/teachers`, label: copy.teachers, icon: "teacher" },
    { href: `${root}/payments`, label: copy.payments, icon: "payments" },
    { href: `${root}/live`, label: copy.live, icon: "video" },
    { href: `${root}/content`, label: CONTENT_COPY[lang].nav, icon: "layers" },
    { href: `${root}/site`, label: CONTENT_COPY[lang].site, icon: "globe" },
    { href: `${root}/security`, label: copy.security, icon: "shield" },
    { href: `${root}/settings`, label: copy.settings, icon: "settings" },
  ];
  const rail = (
    <AdminRail
      lang={lang}
      nav={nav}
      user={{ name: ctx.profile.full_name || ctx.email, email: ctx.email, photo: await signedPhotoUrl(ctx.profile.photo_path) }}
      homeHref={root}
      accountHref={`${root}/account`}
      labels={{
        brand: SITE_CONFIG.brandName[lang],
        area: admin.area,
        account: menu.account,
        site: menu.site,
        signOut: menu.signOut,
        menuOpen: admin.dash.menuOpen,
        menuClose: admin.dash.menuClose,
      }}
    />
  );
  return <AdminBackdrop rail={rail}>{children}</AdminBackdrop>;
}
