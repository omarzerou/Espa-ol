import { Suspense } from "react";
import { signedPhotoUrl } from "@/lib/account/photo";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell/app-shell";
import type { NavItem } from "@/components/app-shell/nav-links";
import { MaintenanceScreen } from "@/components/maintenance";
import { getPublicSettings } from "@/lib/public-settings";
import { isLocale, type Locale } from "@/i18n/config";
import { ACCESS_COPY } from "@/i18n/app/access-copy";
import { STUDENT_COPY } from "@/i18n/app/student-copy";
import { requireUser } from "@/lib/auth/dal";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

// Student area: home (plan status), lessons and live classes.
export default async function StudentLayout({ children, params }: LayoutProps<"/[lang]/app">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <Suspense fallback={<div className="min-h-dvh bg-canvas" />}>
      <StudentShell lang={lang}>{children}</StudentShell>
    </Suspense>
  );
}

async function StudentShell({ lang, children }: { lang: Locale; children: React.ReactNode }) {
  const [ctx, settings] = await Promise.all([requireUser(lang), getPublicSettings()]);
  const copy = ACCESS_COPY[lang];
  const nav = STUDENT_COPY[lang].nav;
  const sections: NavItem[] = [
    { href: `/${lang}/app/lessons`, label: nav.lessons, icon: "book" },
    { href: `/${lang}/app/live`, label: nav.live, icon: "live" },
    { href: `/${lang}/app/games`, label: nav.games, icon: "gamepad", also: [`/${lang}/app/challenge`] },
    { href: `/${lang}/app/review`, label: nav.review, icon: "refresh" },
  ];
  return (
    <AppShell
      lang={lang}
      area={copy.area}
      user={{ name: ctx.profile.full_name || ctx.email, email: ctx.email, photo: await signedPhotoUrl(ctx.profile.photo_path) }}
      homeHref={`/${lang}/app`}
      accountHref={`/${lang}/app/account`}
      planHref={`/${lang}/app/account#plan`}
      playful
      accountLabel={nav.account}
      nav={[
        { href: `/${lang}/app`, label: nav.home, icon: "home", exact: true },
        { href: `/${lang}/app/streak`, label: nav.progress, icon: "flame" },
        // Hidden until achievements have their own page; then point this at it:
        // { href: `/${lang}/app/logros`, label: nav.achievements, icon: "trophy" },
        ...sections,
      ]}
      tabs={[{ href: `/${lang}/app`, label: nav.home, icon: "home", exact: true }, ...sections, { href: `/${lang}/app/streak`, label: nav.progress, icon: "flame" }]}
    >
      {settings.maintenance ? <MaintenanceScreen lang={lang} message={settings.maintenanceMessage} /> : children}
    </AppShell>
  );
}
