import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell/app-shell";
import { isLocale, type Locale } from "@/i18n/config";
import { ACCESS_COPY } from "@/i18n/app/access-copy";
import { requireUser } from "@/lib/auth/dal";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

// Student area. Phase 2 adds lessons and live classes to this navigation.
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
  const ctx = await requireUser(lang);
  const copy = ACCESS_COPY[lang];
  return (
    <AppShell
      lang={lang}
      area={copy.area}
      userName={ctx.profile.full_name || ctx.email}
      nav={[{ href: `/${lang}/app`, label: copy.navHome, icon: "home", exact: true }]}
    >
      {children}
    </AppShell>
  );
}
