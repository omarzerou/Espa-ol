import { Suspense, type ReactNode } from "react";
import { signedPhotoUrl } from "@/lib/account/photo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MaintenanceScreen } from "@/components/maintenance";
import { getPublicSettings } from "@/lib/public-settings";
import { isLocale, type Locale } from "@/i18n/config";
import { TeacherShell as TeacherFrame } from "@/components/teacher/teacher-shell";
import { requireTeacher } from "@/lib/teacher/queries";

export const metadata: Metadata = { robots: { index: false, follow: false } };

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

export default async function TeacherLayout({ children, params }: LayoutProps<"/[lang]/teacher">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <Suspense fallback={<div className="min-h-dvh bg-[#fbf1f5]" />}>
      <TeacherShell lang={lang}>{children}</TeacherShell>
    </Suspense>
  );
}

async function TeacherShell({ lang, children }: { lang: Locale; children: ReactNode }) {
  const [ctx, settings] = await Promise.all([requireTeacher(lang), getPublicSettings()]);
  return (
    <TeacherFrame lang={lang} user={{ name: ctx.profile.full_name || ctx.email, email: ctx.email, photo: await signedPhotoUrl(ctx.profile.photo_path) }}>
      {settings.maintenance ? <MaintenanceScreen lang={lang} message={settings.maintenanceMessage} /> : children}
    </TeacherFrame>
  );
}
