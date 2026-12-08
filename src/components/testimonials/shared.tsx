// Small building blocks shared by the three testimonials variations. Same type system as the
// "Sticker Type" hero: Instrument Serif for display, Plex Mono for labels, Plex Arabic for Arabic.
import type { Locale } from "@/i18n/config";
import type { TestimonialsText } from "./copy";

export const MONO = "font-[family-name:var(--font-plex-mono)] text-[10.5px] uppercase tracking-[0.2em]";
export const ARABIC_FONT = "font-[family-name:var(--font-plex-arabic)]";
export const LATIN_FONT = "font-[family-name:var(--font-inter)] tracking-[-0.01em]";
export const SERIF = "font-[family-name:var(--font-instrument-serif)]";
export const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-rose-700";

/** Body font for a piece of text, by its own direction (a darija review in Latin script stays Latin). */
export function textFont(dir: "rtl" | "ltr"): string {
  return dir === "rtl" ? ARABIC_FONT : LATIN_FONT;
}

/** Small label: mono caps in Spanish, Plex Arabic in Arabic (Arabic has no caps or tracking). */
export function labelFont(lang: Locale): string {
  return lang === "ar" ? `${ARABIC_FONT} text-[12.5px]` : MONO;
}

interface SectionHeadingProps {
  id: string;
  lang: Locale;
  copy: TestimonialsText;
  align?: "start" | "center";
}

export function SectionHeading({ id, lang, copy, align = "start" }: SectionHeadingProps) {
  const isArabic = lang === "ar";
  const centred = align === "center";
  return (
    <div className={centred ? "mx-auto max-w-2xl text-center" : "max-w-xl"}>
      <p className={`flex items-center gap-2.5 text-rose-600 ${centred ? "justify-center" : ""} ${labelFont(lang)}`}>
        <span aria-hidden className="h-px w-6 bg-rose-300" />
        {copy.eyebrow}
      </p>
      <h2
        id={id}
        className={`mt-4 text-balance text-rose-900 ${
          isArabic
            ? `${ARABIC_FONT} text-[34px] leading-[1.25] font-medium md:text-[52px]`
            : `font-[family-name:var(--font-jakarta)] font-semibold text-[38px] leading-[1.05] tracking-[-0.03em] md:text-[54px]`
        }`}
      >
        {copy.title[0]}
        <span className={isArabic ? "text-rose-600" : "text-rose-600 italic"}>{copy.title[1]}</span>
      </h2>
      <p className={`mt-4 text-[15.5px] leading-relaxed text-muted md:text-[17px] ${isArabic ? ARABIC_FONT : LATIN_FONT}`}>
        {copy.subtitle}
      </p>
    </div>
  );
}

/** Renders the review with one phrase marked like a highlighter stroke. */
export function Highlighted({ text, phrase }: { text: string; phrase: string }) {
  const at = phrase ? text.indexOf(phrase) : -1;
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <mark className="rounded-[2px] bg-transparent bg-[linear-gradient(transparent_55%,var(--color-rose-200)_55%,var(--color-rose-200)_92%,transparent_92%)] px-0.5 text-inherit [box-decoration-break:clone]">
        {phrase}
      </mark>
      {text.slice(at + phrase.length)}
    </>
  );
}

/** Five small stars, drawn rather than emoji so they match the brand colour. */
export function Stars({ label, className = "" }: { label: string; className?: string }) {
  return (
    <span role="img" aria-label={label} className={`inline-flex gap-[3px] text-rose-600 ${className}`}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} viewBox="0 0 12 12" width="12" height="12" aria-hidden className="fill-current">
          <path d="M6 .8l1.53 3.3 3.6.42-2.66 2.47.7 3.56L6 8.77 2.83 10.55l.7-3.56L.87 4.52l3.6-.42z" />
        </svg>
      ))}
    </span>
  );
}

/** "Alumna · A1" signature: no invented names, the reviews are anonymous. */
export function Signature({ lang, copy, index }: { lang: Locale; copy: TestimonialsText; index: number }) {
  return (
    <p className="flex items-center gap-2 text-muted">
      <span className={lang === "ar" ? `${ARABIC_FONT} text-[13.5px]` : `${LATIN_FONT} text-[13.5px]`}>{copy.author}</span>
      <span aria-hidden className="text-subtle">
        ·
      </span>
      <span dir="ltr" className={`${MONO} text-rose-700`}>
        A1 · {String(index + 1).padStart(2, "0")}
      </span>
    </p>
  );
}

/** Same rose-900 chip as the hero's hover labels: Spanish word · Arabic translation. */
export function VocabChip({ es, ar, className = "" }: { es: string; ar: string; className?: string }) {
  return (
    <span
      dir="ltr"
      className={`inline-flex items-center gap-[7px] rounded-[4px] bg-rose-900 px-2.5 pt-1.5 pb-[5px] text-[10.5px] leading-none whitespace-nowrap text-white shadow-[0_4px_12px_-4px_rgba(94,22,49,0.35)] ${className}`}
    >
      <span lang="es" className="font-[family-name:var(--font-plex-mono)] font-medium tracking-[0.16em]">
        {es}
      </span>
      <span aria-hidden className="opacity-50">
        ·
      </span>
      <span lang="ar" dir="rtl" className={`${ARABIC_FONT} text-[12px] font-medium`}>
        {ar}
      </span>
    </span>
  );
}
