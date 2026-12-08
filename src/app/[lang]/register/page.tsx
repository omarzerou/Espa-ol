// Registration placeholder: every "Register" button points here, so it must never be a 404.
// Real sign-up arrives with Supabase; until then we send people to WhatsApp.
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { WhatsappButton } from "@/components/whatsapp-button";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export default async function RegisterPage({ params }: PageProps<"/[lang]/register">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = await getDictionary(lang);

  return (
    <div className="flex min-h-full flex-col bg-white">
      <SiteHeader lang={lang} dict={dict} />
      <main className="flex flex-1 items-center bg-[radial-gradient(#f3c6d6_1.5px,transparent_1.5px)] [background-size:22px_22px]">
        <div className="mx-auto max-w-xl px-4 py-20 text-center">
          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-line sm:p-10">
            <h1 className="text-3xl font-extrabold tracking-tight text-ink md:text-4xl">{dict.register.title}</h1>
            <p className="mt-4 text-lg leading-relaxed text-muted">{dict.register.text}</p>
            <div className="mt-8 flex justify-center">
              <WhatsappButton
                label={dict.hero.ctaSecondary}
                message={dict.whatsapp.message}
                notConfiguredLabel={dict.whatsapp.notConfigured}
                className="min-h-14 w-full px-4 py-3 text-lg sm:w-auto sm:px-8"
              />
            </div>
            <Link href={`/${lang}`} className="mt-6 inline-block rounded-full px-3 py-2 font-semibold text-brand-dark hover:underline">
              {dict.register.back}
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter lang={lang} dict={dict} />
    </div>
  );
}
