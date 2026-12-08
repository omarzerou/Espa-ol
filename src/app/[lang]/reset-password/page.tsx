import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { ResetPasswordForm } from "@/components/auth/password-forms";
import { isLocale } from "@/i18n/config";
import { AUTH_COPY } from "@/i18n/app/auth-copy";

export const metadata: Metadata = { robots: { index: false, follow: false } };

// Reached from the reset email: the callback route has already opened a session for this user.
export default async function ResetPasswordPage({ params }: PageProps<"/[lang]/reset-password">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const copy = AUTH_COPY[lang];

  return (
    <AuthShell lang={lang} eyebrow={copy.reset.eyebrow} title={copy.reset.title}>
      <ResetPasswordForm lang={lang} copy={copy} />
    </AuthShell>
  );
}
