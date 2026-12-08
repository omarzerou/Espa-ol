// Index of the hero variations, to compare them side by side. Not linked from the site.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HERO_FONT_VARIABLES } from "@/components/heroes/shared/fonts";
import { isLocale } from "@/i18n/config";

export const metadata: Metadata = { robots: { index: false, follow: false } };

const VARIATIONS = [
  { slug: "1", name: "Sticker Type", note: "Type + stickers · hover the letters" },
  { slug: "2", name: "Prioritize", note: "Framed canvas · floating glass folders" },
  { slug: "3", name: "Kindred", note: "Dot-matrix hands · calm, editorial" },
] as const;

export default async function HeroesIndexPage({ params }: PageProps<"/[lang]/heroes">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  return (
    <main
      data-hero-showcase
      dir="ltr"
      className={`${HERO_FONT_VARIABLES} flex min-h-svh flex-1 items-center justify-center bg-canvas font-[family-name:var(--font-inter)]`}
    >
      <div className="w-full max-w-xl px-6">
        <p className="font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-subtle">
          Español con Sara · Hero variations
        </p>
        <ol className="mt-6 divide-y divide-line border-y border-line">
          {VARIATIONS.map((variation) => (
            <li key={variation.slug}>
              <Link
                href={`/${lang}/heroes/${variation.slug}`}
                className="group flex items-baseline gap-5 py-5 outline-offset-4 transition-colors"
              >
                <span className="font-[family-name:var(--font-plex-mono)] text-xs text-subtle">0{variation.slug}</span>
                <span className="font-[family-name:var(--font-instrument-serif)] text-3xl text-ink transition-colors group-hover:text-rose-700">
                  {variation.name}
                </span>
                <span className="ms-auto text-sm text-muted">{variation.note}</span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </main>
  );
}
