import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Baloo_Bhaijaan_2 } from "next/font/google";
import { FloatingWhatsapp } from "@/components/floating-whatsapp";
import { RevealObserver } from "@/components/reveal-observer";
import { SITE_CONFIG } from "@/config/site";
import { LOCALES, LOCALE_DIRECTION, isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import "../globals.css";

// Letra redondeada, con árabe y latín en el mismo estilo.
const baloo = Baloo_Bhaijaan_2({
  variable: "--font-baloo",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = await getDictionary(lang);
  return {
    metadataBase: new URL(SITE_CONFIG.siteUrl),
    title: `${SITE_CONFIG.brandName[lang]} · ${dict.meta.title}`,
    description: dict.meta.description,
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = await getDictionary(lang);

  return (
    <html lang={lang} dir={LOCALE_DIRECTION[lang]} className={`${baloo.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        {children}
        <RevealObserver />
        <FloatingWhatsapp
          label={dict.whatsapp.floating}
          message={dict.whatsapp.message}
          notConfiguredLabel={dict.whatsapp.notConfigured}
        />
      </body>
    </html>
  );
}
