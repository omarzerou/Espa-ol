import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/auth/password-forms";
import { isLocale } from "@/i18n/config";
import { AUTH_COPY } from "@/i18n/app/auth-copy";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function ForgotPasswordPage({ params }: PageProps<"/[lang]/forgot-password">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const copy = AUTH_COPY[lang];

  return (
    <AuthShell
      lang={lang}
      eyebrow={copy.forgot.eyebrow}
      title={copy.forgot.title}
      intro={copy.forgot.text}
      footer={
        <Link href={`/${lang}/login`} className="font-medium text-rose-700 hover:underline">
          {copy.forgot.back}
        </Link>
      }
    >
      <ForgotPasswordForm lang={lang} copy={copy} />
    </AuthShell>
  );
}
