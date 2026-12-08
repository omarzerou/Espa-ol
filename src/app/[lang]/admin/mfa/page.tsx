import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { MfaForm } from "@/components/admin/mfa-form";
import { isLocale, type Locale } from "@/i18n/config";
import { ADMIN_COPY } from "@/i18n/app/admin-copy";
import { homePathFor, requireUser } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

export const metadata: Metadata = { robots: { index: false, follow: false } };

// Second step for the superadmin: the authenticator app code is required to open /admin.
export default async function AdminMfaPage({ params }: PageProps<"/[lang]/admin/mfa">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <Suspense fallback={<div className="min-h-dvh bg-canvas" />}>
      <MfaStep lang={lang} />
    </Suspense>
  );
}

async function MfaStep({ lang }: { lang: Locale }) {
  const ctx = await requireUser(lang);
  if (ctx.profile.role !== "superadmin") redirect(homePathFor(lang, ctx.profile.role));
  if (ctx.aal === "aal2") redirect(`/${lang}/admin`);

  const supabase = await createClient();
  const { data } = await supabase.auth.mfa.listFactors();
  const verified = data?.totp.find((f) => f.status === "verified") ?? null;
  const copy = ADMIN_COPY[lang].mfa;

  return (
    <AuthShell
      lang={lang}
      eyebrow={copy.eyebrow}
      title={verified ? copy.challengeTitle : copy.enrollTitle}
      intro={verified ? copy.challengeText : copy.enrollText}
    >
      <MfaForm copy={copy} factorId={verified?.id ?? null} adminHref={`/${lang}/admin`} />
    </AuthShell>
  );
}
