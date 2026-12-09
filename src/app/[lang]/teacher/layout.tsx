import { Suspense, type ReactNode } from "react";
import { signedPhotoUrl } from "@/lib/account/photo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell/app-shell";
import { MaintenanceScreen } from "@/components/maintenance";
import { getPublicSettings } from "@/lib/public-settings";
import { isLocale, type Locale } from "@/i18n/config";
import { TEACHER_COPY } from "@/i18n/app/teacher-copy";
import { requireTeacher } from "@/lib/teacher/queries";

export const metadata: Metadata = { robots: { index: false, follow: false } };

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

export default async function TeacherLayout({ children, params }: LayoutProps<"/[lang]/teacher">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <Suspense fallback={<div className="min-h-dvh bg-canvas" />}>
      <TeacherShell lang={lang}>{children}</TeacherShell>
    </Suspense>
  );
}

async function TeacherShell({ lang, children }: { lang: Locale; children: ReactNode }) {
  const [ctx, settings] = await Promise.all([requireTeacher(lang), getPublicSettings()]);
  const copy = TEACHER_COPY[lang];
  return (
    <AppShell
      lang={lang}
      area={copy.area}
      user={{ name: ctx.profile.full_name || ctx.email, email: ctx.email, photo: await signedPhotoUrl(ctx.profile.photo_path) }}
      homeHref={`/${lang}/teacher`}
      accountHref={`/${lang}/teacher/account`}
      nav={[
        { href: `/${lang}/teacher`, label: copy.nav.students, icon: "users", exact: true, also: [`/${lang}/teacher/students/`] },
        { href: `/${lang}/teacher/live`, label: copy.nav.live, icon: "live" },
      ]}
    >
      <div className="mx-auto w-full max-w-4xl">{settings.maintenance ? <MaintenanceScreen lang={lang} message={settings.maintenanceMessage} /> : children}</div>
    </AppShell>
  );
}
