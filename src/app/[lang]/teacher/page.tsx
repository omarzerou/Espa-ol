import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell/app-shell";
import base from "@/components/sections/how-it-works/how.module.css";
import { CARD } from "@/components/ui/styles";
import { isLocale, type Locale } from "@/i18n/config";
import { ACCESS_COPY } from "@/i18n/app/access-copy";
import { homePathFor, requireUser } from "@/lib/auth/dal";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

// Placeholder for the teacher panel (phase 2). Already protected by role.
export default async function TeacherPage({ params }: PageProps<"/[lang]/teacher">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <Suspense fallback={<div className="min-h-dvh bg-canvas" />}>
      <TeacherHome lang={lang} />
    </Suspense>
  );
}

async function TeacherHome({ lang }: { lang: Locale }) {
  const ctx = await requireUser(lang);
  if (ctx.profile.role !== "teacher") redirect(homePathFor(lang, ctx.profile.role));
  const copy = ACCESS_COPY[lang].teacher;
  return (
    <AppShell
      lang={lang}
      area={copy.area}
      userName={ctx.profile.full_name || ctx.email}
      nav={[{ href: `/${lang}/teacher`, label: ACCESS_COPY[lang].navHome, icon: "home", exact: true }]}
    >
      <div className={`${base.root} mx-auto max-w-2xl py-10`}>
        <section className={CARD}>
          <h1 className={`${base.display} text-[30px]`}>{copy.title}</h1>
          <p className="mt-3 text-muted">{copy.text}</p>
        </section>
      </div>
    </AppShell>
  );
}
