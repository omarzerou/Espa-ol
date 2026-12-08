import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Noto_Naskh_Arabic } from "next/font/google";
import { HERO_FONT_VARIABLES } from "@/components/heroes/shared/fonts";
import { FloatingWhatsapp } from "@/components/floating-whatsapp";
import { HideOnAppRoutes } from "@/components/hide-on-app-routes";
import { RevealObserver } from "@/components/reveal-observer";
import { SITE_CONFIG } from "@/config/site";
import { LOCALES, LOCALE_DIRECTION, isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getPublicSettings } from "@/lib/public-settings";
import "../globals.css";

// Base font of the whole site: Noto Naskh Arabic for Arabic; Latin text falls through to Inter.
const baloo = Noto_Naskh_Arabic({
  variable: "--font-baloo",
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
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
  const [dict, settings] = await Promise.all([getDictionary(lang), getPublicSettings()]);

  return (
    <html lang={lang} dir={LOCALE_DIRECTION[lang]} className={`${baloo.variable} ${HERO_FONT_VARIABLES} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        {children}
        {/* Both read the URL, so they stream in after the static shell (Cache Components). */}
        <Suspense fallback={null}>
          <RevealObserver />
        </Suspense>
        <Suspense fallback={null}>
        <HideOnAppRoutes>
          <FloatingWhatsapp
            label={dict.whatsapp.floating}
            message={dict.whatsapp.message}
            notConfiguredLabel={dict.whatsapp.notConfigured}
            number={settings.whatsappNumber}
          />
        </HideOnAppRoutes>
        </Suspense>
      </body>
    </html>
  );
}
