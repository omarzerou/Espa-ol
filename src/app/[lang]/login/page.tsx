// Sign-in placeholder: the header's "Log in" link points here, so it must never be a 404.
// Email + password, as the client chose. Real sign-in (and password recovery) arrives with the
// app's backend; until then the form is shown but cannot be sent.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HeroHeader } from "@/components/heroes/sticker-type/hero-header";
import { HERO_FONT_VARIABLES } from "@/components/heroes/shared/fonts";
import base from "@/components/sections/how-it-works/how.module.css";
import { SiteFooter } from "@/components/site-footer";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export const metadata: Metadata = { robots: { index: false, follow: false } };

interface LoginCopy {
  eyebrow: string;
  title: string;
  email: string;
  password: string;
  submit: string;
  soon: string;
  noAccount: string;
  register: string;
}

const LOGIN_COPY: Record<Locale, LoginCopy> = {
  ar: {
    eyebrow: "BIENVENIDA",
    title: "أهلاً بعودتكِ",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    submit: "دخول",
    soon: "تسجيل الدخول متاح قريباً.",
    noAccount: "ليس لديكِ حساب؟",
    register: "سجّلي الآن",
  },
  es: {
    eyebrow: "BIENVENIDA",
    title: "Hola de nuevo",
    email: "Correo electrónico",
    password: "Contraseña",
    submit: "Entrar",
    soon: "El acceso estará disponible muy pronto.",
    noAccount: "¿Aún no tienes cuenta?",
    register: "Regístrate",
  },
};

const FIELD =
  "mt-2 block h-12 w-full rounded-2xl bg-white px-4 text-[15px] text-ink ring-1 ring-rose-100 outline-none transition-shadow focus:ring-2 focus:ring-rose-300";

export default async function LoginPage({ params }: PageProps<"/[lang]/login">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  const copy = LOGIN_COPY[lang];

  return (
    <div className={`${HERO_FONT_VARIABLES} flex min-h-full flex-1 flex-col bg-canvas`}>
      <HeroHeader lang={lang} />
      <main className={`${base.root} flex flex-1 items-center justify-center bg-[#fdf1f5] px-4 py-16`}>
        <div className="w-full max-w-md rounded-[28px] bg-white p-7 shadow-[0_30px_60px_-36px_rgba(94,22,49,0.35)] ring-1 ring-rose-100 md:p-9">
          <p className={`${base.mono} text-rose-600`}>{copy.eyebrow}</p>
          <h1 className={`${base.display} mt-3 text-[40px] leading-tight`}>{copy.title}</h1>

          <form className="mt-7 space-y-5" aria-describedby="login-soon">
            <label className="block text-[14px] text-muted">
              {copy.email}
              <input type="email" name="email" autoComplete="email" dir="ltr" className={FIELD} />
            </label>
            <label className="block text-[14px] text-muted">
              {copy.password}
              <input type="password" name="password" autoComplete="current-password" dir="ltr" className={FIELD} />
            </label>
            <button
              type="submit"
              disabled
              className="h-12 w-full cursor-not-allowed rounded-full bg-rose-900 text-[15px] font-medium text-white opacity-60"
            >
              {copy.submit}
            </button>
            <p id="login-soon" className="text-center text-[13.5px] text-muted">
              {copy.soon}
            </p>
          </form>

          <p className="mt-6 border-t border-rose-100 pt-5 text-center text-[14px] text-muted">
            {copy.noAccount}{" "}
            <Link href={`/${lang}/register`} className="font-medium text-rose-700 hover:underline">
              {copy.register}
            </Link>
          </p>
        </div>
      </main>
      <SiteFooter lang={lang} dict={dict} />
    </div>
  );
}
