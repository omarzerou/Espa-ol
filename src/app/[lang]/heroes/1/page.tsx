// Hero variation 1: "Sticker Type" (adapted from MotionSites). Shows only the header + hero.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StickerTypeHero } from "@/components/heroes/sticker-type";
import { HERO_FONT_VARIABLES } from "@/components/heroes/shared/fonts";
import { isLocale } from "@/i18n/config";

export const metadata: Metadata = { robots: { index: false, follow: false } };

// Preview route: it reads `params` before rendering, so navigations into it may block. The page is
// still prerendered; this only opts it out of the dev-time instant-navigation check (Next 16 docs:
// route-segment-config/instant.md), same as the /sections previews.
export const instant = false;

export default async function HeroVariation1Page({
  params,
}: PageProps<"/[lang]/heroes/1">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  return (
    <div
      data-hero-showcase
      className={`${HERO_FONT_VARIABLES} flex min-h-svh flex-1 flex-col`}
    >
      <StickerTypeHero lang={lang} />
    </div>
  );
}
