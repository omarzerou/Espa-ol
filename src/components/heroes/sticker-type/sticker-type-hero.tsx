import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { STICKER_TYPE_COPY } from "./copy";
import { HeroHeader } from "./hero-header";
import { IntroProvider } from "./intro-context";
import { StickerStage } from "./sticker-stage";

// Hero variation 1, "Sticker Type": a loader ring of stickers that turns into the word "Español";
// hovering a letter swaps it for a small cluster of stickers and a vocabulary chip.
export function StickerTypeHero({ lang }: { lang: Locale }) {
  const copy = STICKER_TYPE_COPY[lang];
  const isArabic = lang === "ar";
  const textFont = isArabic
    ? "font-[family-name:var(--font-plex-arabic)]"
    : "font-[family-name:var(--font-inter)] tracking-[-0.01em]";

  return (
    <div className="flex h-svh min-h-0 flex-col overflow-hidden bg-canvas">
      <IntroProvider>
        <HeroHeader lang={lang} />
        <StickerStage heading={copy.heading} loading={copy.loading} loadingIsArabic={isArabic}>
          <p className={`text-[17px] leading-relaxed text-muted ${textFont}`}>{copy.tagline}</p>
          <Link
            href={`/${lang}/register`}
            className={`group inline-flex items-center gap-2 rounded-sm text-[15px] font-medium text-rose-700 transition-colors hover:text-rose-800 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-rose-700 ${textFont}`}
          >
            {copy.cta}
            <svg
              viewBox="0 0 24 24"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
              className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1"
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
        </StickerStage>
      </IntroProvider>
    </div>
  );
}
