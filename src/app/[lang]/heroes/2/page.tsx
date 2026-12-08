// Hero variation 2: "Prioritize" (adapted from MotionSites). Shows only the header + hero.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PrioritizeHero } from "@/components/heroes/prioritize";
import { HERO_FONT_VARIABLES } from "@/components/heroes/shared/fonts";
import { isLocale } from "@/i18n/config";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function HeroVariation2Page({ params }: PageProps<"/[lang]/heroes/2">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  return (
    <div data-hero-showcase className={`${HERO_FONT_VARIABLES} flex min-h-svh flex-1 flex-col`}>
      <PrioritizeHero lang={lang} />
    </div>
  );
}
