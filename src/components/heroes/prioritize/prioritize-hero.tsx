import { LOCALE_DIRECTION, type Locale } from "@/i18n/config";
import { PRIORITIZE_COPY } from "./copy";
import { GlassDefs } from "./glass-folder";
import { HeroCopy } from "./hero-copy";
import { HeroHeader } from "./hero-header";
import { ParallaxPanel } from "./parallax-panel";
import styles from "./prioritize.module.css";
import { AnywhereWidget, ProgressWidget } from "./widgets-bottom";
import { NextClassWidgets, NoteWidgets } from "./widgets-top";

const FONT_STACK = {
  ar: "var(--font-plex-arabic), var(--font-inter), system-ui, sans-serif",
  es: "var(--font-inter), var(--font-plex-arabic), system-ui, sans-serif",
} satisfies Record<Locale, string>;

// Hero variation 2 "Prioritize": header + one rounded dotted panel (inset 20px) that fills the rest of
// the viewport, centred copy, and four frosted-glass folders bleeding off the panel's corners.
export function PrioritizeHero({ lang }: { lang: Locale }) {
  const copy = PRIORITIZE_COPY[lang];
  const dir = LOCALE_DIRECTION[lang];

  return (
    <div
      className={`${styles.root} flex h-svh min-h-[640px] flex-col bg-white antialiased`}
      style={{ fontFamily: FONT_STACK[lang] }}
    >
      <HeroHeader lang={lang} copy={copy} />

      <ParallaxPanel
        className={`${styles.panel} relative mx-5 mb-5 flex min-h-0 flex-1 items-center justify-center overflow-hidden`}
      >
        <GlassDefs />
        <div className={styles.dots} aria-hidden />

        <div aria-hidden className="absolute inset-0 select-none">
          <NoteWidgets dir={dir} />
          <NextClassWidgets dir={dir} copy={copy.nextClass} />
          <ProgressWidget dir={dir} copy={copy.progress} />
          <AnywhereWidget dir={dir} copy={copy.anywhere} />
        </div>

        <HeroCopy lang={lang} copy={copy} />
      </ParallaxPanel>
    </div>
  );
}
