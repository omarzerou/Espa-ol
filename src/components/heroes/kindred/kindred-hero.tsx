import Link from "next/link";
import type { CSSProperties } from "react";
import type { Locale } from "@/i18n/config";
import { KINDRED_COPY } from "./copy";
import { DotHandsCanvas } from "./dot-hands-canvas";
import { FeatureIcon } from "./icons";
import { KindredNav } from "./kindred-nav";

const FONT_STACK: Record<Locale, string> = {
  ar: "var(--font-plex-arabic), var(--font-inter), system-ui, sans-serif",
  es: "var(--font-inter), var(--font-plex-arabic), system-ui, sans-serif",
};

// The reference's rainbow underglow, re-tuned to a rose spectrum.
const GLOW_STYLE: CSSProperties = {
  backgroundImage: "linear-gradient(90deg, #ffc9a8, #faa9c6, #f07aa3, #e3508a, #c7a2ff, #ffb3c7)",
};

const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)]";

// Hero variation 3 "Kindred": two hands (teacher and student, Spanish and Arabic) reach toward each other
// as a live LED dot matrix behind a quiet, centred headline.
export function KindredHero({ lang }: { lang: Locale }) {
  const copy = KINDRED_COPY[lang];
  const isArabic = lang === "ar";

  return (
    <section
      style={{ fontFamily: FONT_STACK[lang] }}
      className="relative h-svh min-h-[660px] w-full overflow-hidden bg-canvas text-ink antialiased"
    >
      <DotHandsCanvas />
      <KindredNav lang={lang} copy={copy} />

      <div className="absolute left-1/2 top-[24.5%] z-[3] w-[min(92vw,720px)] -translate-x-1/2 text-center">
        <h1
          className={`text-[clamp(38px,3.75vw,68px)] font-medium text-balance ${
            isArabic ? "leading-[1.25] tracking-normal" : "leading-[1.04] tracking-[-0.035em]"
          }`}
        >
          <span className="block text-subtle">{copy.headline[0]}</span>
          <span className="block text-ink">{copy.headline[1]}</span>
        </h1>

        <p
          className={`mx-auto mt-5 max-w-[340px] text-balance text-muted ${
            // Arabic glyphs read smaller at the same size, so the Arabic subline is one step larger.
            isArabic ? "text-[clamp(14px,1.1vw,16px)] leading-[1.6]" : "text-[clamp(13px,1.02vw,15.5px)] leading-[1.4]"
          }`}
        >
          {copy.subline}
        </p>

        <div className="group relative isolate mt-[clamp(34px,3.6vw,52px)] inline-block">
          <span
            aria-hidden="true"
            style={GLOW_STYLE}
            className={`pointer-events-none absolute inset-x-[10%] -bottom-1.5 -z-10 h-4 rounded-[50%] opacity-85 blur-[9px] transition-[opacity,filter,translate] duration-300 ${EASE} group-hover:translate-y-[3px] group-hover:opacity-100 group-hover:blur-[12px] group-has-[:focus-visible]:opacity-100`}
          />
          <Link
            href={`/${lang}/register`}
            className={`relative block rounded-full bg-rose-600 px-5 py-[11px] ${isArabic ? "text-[14.5px]" : "text-[13.5px]"} leading-[1.2] font-medium text-white transition-[translate,background-color] duration-300 ${EASE} outline-none group-hover:-translate-y-px group-hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-rose-700 active:translate-y-0 active:bg-rose-800`}
          >
            {copy.cta}
          </Link>
        </div>
      </div>

      <ul
        aria-label={copy.featuresLabel}
        className={`absolute inset-x-0 bottom-[clamp(28px,6vh,64px)] z-[3] flex flex-wrap items-center justify-center gap-x-[clamp(26px,4.6vw,66px)] gap-y-3 px-4 text-[clamp(14px,1.18vw,17px)] font-medium text-subtle ${
          isArabic ? "tracking-normal" : "tracking-[-0.01em]"
        }`}
      >
        {copy.features.map((feature) => (
          <li key={feature.icon} className="flex items-center gap-[7px] whitespace-nowrap">
            <FeatureIcon name={feature.icon} />
            {feature.label}
          </li>
        ))}
      </ul>
    </section>
  );
}
