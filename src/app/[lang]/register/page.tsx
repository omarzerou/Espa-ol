import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";
import { isLocale } from "@/i18n/config";
import { AUTH_COPY } from "@/i18n/app/auth-copy";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function RegisterPage({ params }: PageProps<"/[lang]/register">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const copy = AUTH_COPY[lang];

  return (
    <AuthShell
      lang={lang}
      eyebrow={copy.register.eyebrow}
      title={copy.register.title}
      intro={copy.register.text}
      footer={
        <>
          {copy.register.hasAccount}{" "}
          <Link href={`/${lang}/login`} className="font-medium text-rose-700 hover:underline">
            {copy.register.login}
          </Link>
        </>
      }
    >
      <RegisterForm lang={lang} copy={copy} />
    </AuthShell>
  );
}
