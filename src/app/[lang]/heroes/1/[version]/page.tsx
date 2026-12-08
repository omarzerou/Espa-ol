// Three refinements of hero 1 ("Sticker Type"): more Arabic above, a smaller "Español".
// /[lang]/heroes/1/v1, /v2, /v3. The original stays at /[lang]/heroes/1 for comparison.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HERO_FONT_VARIABLES } from "@/components/heroes/shared/fonts";
import {
  HERO_VERSIONS,
  isHeroVersion,
} from "@/components/heroes/sticker-type/versions/copy";
import { StickerTypeVersionHero } from "@/components/heroes/sticker-type/versions/version-hero";
import { isLocale } from "@/i18n/config";

export const metadata: Metadata = { robots: { index: false, follow: false } };

// Preview route: it reads `params` before rendering, so navigations into it may block. The page is
// still prerendered; this only opts it out of the dev-time instant-navigation check (Next 16 docs:
// route-segment-config/instant.md), same as the /sections previews.
export const instant = false;

// Known at build time, so the page (and the client hooks in its header) prerender fully.
export function generateStaticParams() {
  return HERO_VERSIONS.map((version) => ({ version }));
}

export default async function HeroVersionPage({
  params,
}: PageProps<"/[lang]/heroes/1/[version]">) {
  const { lang, version } = await params;
  if (!isLocale(lang) || !isHeroVersion(version)) notFound();

  return (
    <div
      data-hero-showcase
      className={`${HERO_FONT_VARIABLES} flex min-h-svh flex-1 flex-col`}
    >
      <StickerTypeVersionHero lang={lang} version={version} />
    </div>
  );
}
