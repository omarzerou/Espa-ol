import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { isLocale, type Locale } from "@/i18n/config";
import { AUTH_COPY, type AuthErrorKey } from "@/i18n/app/auth-copy";

export const metadata: Metadata = { robots: { index: false, follow: false } };

const URL_ERRORS: readonly AuthErrorKey[] = ["blocked", "link"];

export default async function LoginPage({ params, searchParams }: PageProps<"/[lang]/login">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const copy = AUTH_COPY[lang];

  return (
    <AuthShell
      lang={lang}
      eyebrow={copy.login.eyebrow}
      title={copy.login.title}
      footer={
        <>
          {copy.login.noAccount}{" "}
          <Link href={`/${lang}/register`} className="font-medium text-rose-700 hover:underline">
            {copy.login.register}
          </Link>
        </>
      }
    >
      <Suspense fallback={<LoginForm lang={lang} copy={copy} />}>
        <LoginFormFromUrl lang={lang} searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}

// ?next= (where to go after signing in) and ?error= come from the URL, so they render at request time.
async function LoginFormFromUrl({ lang, searchParams }: { lang: Locale; searchParams: PageProps<"/[lang]/login">["searchParams"] }) {
  const query = await searchParams;
  const next = typeof query.next === "string" ? query.next : undefined;
  const error = URL_ERRORS.find((key) => key === query.error);
  return <LoginForm lang={lang} copy={AUTH_COPY[lang]} next={next} initialError={error} />;
}
