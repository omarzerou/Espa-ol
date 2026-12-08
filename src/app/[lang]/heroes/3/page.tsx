// Hero variation 3: "Kindred" (adapted from MotionSites). Shows only the header + hero.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { KindredHero } from "@/components/heroes/kindred";
import { HERO_FONT_VARIABLES } from "@/components/heroes/shared/fonts";
import { isLocale } from "@/i18n/config";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function HeroVariation3Page({ params }: PageProps<"/[lang]/heroes/3">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  return (
    <div data-hero-showcase className={`${HERO_FONT_VARIABLES} flex min-h-svh flex-1 flex-col`}>
      <KindredHero lang={lang} />
    </div>
  );
}
