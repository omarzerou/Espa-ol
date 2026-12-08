import Link from "next/link";
import type { ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import { STICKER_TYPE_COPY } from "../copy";
import { HeroHeader } from "../hero-header";
import { IntroProvider } from "../intro-context";
import { StickerStage } from "../sticker-stage";
import { stickerSrc } from "../stickers";
import { VERSIONS_COPY, type HeroVersion } from "./copy";

const ARABIC = "font-[family-name:var(--font-plex-arabic)]";
const LATIN = "font-[family-name:var(--font-inter)] tracking-[-0.01em]";
const HEADING_LATIN = "font-[family-name:var(--font-jakarta)] tracking-[-0.025em]";
const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-rose-700";

interface Ctx {
  lang: Locale;
  font: string;
  copy: (typeof VERSIONS_COPY)[Locale];
  base: (typeof STICKER_TYPE_COPY)[Locale];
}

// The chosen "Sticker Type" hero with more Arabic above the word and a smaller "Español".
export function StickerTypeVersionHero({
  lang,
  version,
  copy,
  base,
}: {
  lang: Locale;
  version: HeroVersion;
  /** Texts edited in Admin > Site texts (defaults to the built-in copy). */
  copy?: (typeof VERSIONS_COPY)[Locale];
  base?: (typeof STICKER_TYPE_COPY)[Locale];
}) {
  const ctx: Ctx = {
    lang,
    font: lang === "ar" ? ARABIC : LATIN,
    copy: copy ?? VERSIONS_COPY[lang],
    base: base ?? STICKER_TYPE_COPY[lang],
  };
  const stage = {
    heading: ctx.base.heading,
    loading: ctx.base.loading,
    loadingIsArabic: lang === "ar",
  };

  return (
    <div className="flex min-h-svh flex-col bg-canvas md:h-svh md:overflow-hidden">
      <IntroProvider>
        <HeroHeader lang={lang} copy={ctx.base} />
        {version === "v1" && (
          <StickerStage
            {...stage}
            layout="stack"
            wordSize="clamp(150px, 15.5vw, 250px)"
            wordSizeSmall="25vw"
            above={<V1Above {...ctx} />}
          >
            <p
              className={`mt-5 max-w-[34rem] md:mt-[3.2svh] text-balance text-[15px] leading-relaxed text-muted md:text-[17px] ${ctx.font}`}
            >
              {ctx.copy.subtitle}
            </p>
            <CtaRow {...ctx} />
            <Hint {...ctx} />
          </StickerStage>
        )}
        {version === "v2" && (
          <StickerStage
            {...stage}
            layout="stack"
            script={lang === "ar" ? "arabic" : "latin"}
            wordSize={
              lang === "ar"
                ? "clamp(130px, 13vw, 210px)"
                : "clamp(160px, 17.5vw, 280px)"
            }
            wordSizeSmall={lang === "ar" ? "29vw" : "26vw"}
            above={<V2Above {...ctx} />}
          >
            <Translation lang={lang} gloss={ctx.base.gloss} />
            <Points {...ctx} />
            <CtaRow {...ctx} />
          </StickerStage>
        )}
      </IntroProvider>
    </div>
  );
}

function Headline({ copy, font, className }: Ctx & { className: string }) {
  return (
    <p className={`font-semibold text-ink ${font === LATIN ? HEADING_LATIN : font} ${className}`}>
      {copy.headlineStart}{" "}
      <span className="text-rose-600">{copy.headlineAccent}</span>
    </p>
  );
}

function Eyebrow({ copy, font, className = "" }: Ctx & { className?: string }) {
  return (
    <p
      className={`inline-flex items-center gap-2.5 text-[13px] text-muted md:text-[14px] ${font} ${className}`}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-rose-500" />
      {copy.eyebrow}
    </p>
  );
}

// v1: eyebrow + a large two-line Arabic headline; the word comes after, as the answer.
function V1Above(ctx: Ctx) {
  return (
    <div className="mb-6 flex flex-col items-center gap-5 md:mb-[3.2svh]">
      <Eyebrow {...ctx} />
      <Headline
        {...ctx}
        className="text-[32px] leading-[1.3] md:text-[52px] md:leading-[1.22] [&>span]:block"
      />
    </div>
  );
}

// v2: a one-line headline with its subtitle; the word reads like a dictionary entry below.
function V2Above(ctx: Ctx) {
  return (
    <div className="mb-4 flex flex-col items-center gap-3 md:mb-[2.2svh]">
      <Headline
        {...ctx}
        className="text-balance text-[26px] leading-snug md:text-[40px]"
      />
      <p
        className={`max-w-[36rem] text-balance text-[15px] leading-relaxed text-muted md:text-[17px] ${ctx.font}`}
      >
        {ctx.copy.subtitle}
      </p>
    </div>
  );
}

// Under the big word, its translation into the other language: «الإسبانية» under "Español",
// and "Español" under «الإسبانية» on the Arabic page.
function Translation({ lang, gloss }: { lang: Locale; gloss: string }) {
  if (lang === "ar") {
    return (
      <p
        lang="es"
        dir="ltr"
        className="mt-1 font-[family-name:var(--font-instrument-serif)] text-[28px] italic leading-none text-rose-600 md:text-[34px]"
      >
        Español
      </p>
    );
  }
  return (
    <p
      lang="ar"
      dir="rtl"
      className={`${ARABIC} mt-1 text-[24px] font-medium leading-none text-rose-600 md:text-[28px]`}
    >
      {gloss}
    </p>
  );
}

function Points({ copy, font }: Ctx) {
  return (
    <ul className="mt-5 grid w-full max-w-[22rem] grid-cols-3 gap-2 md:mt-[2.6svh] md:flex md:w-auto md:max-w-none md:gap-0">
      {copy.points.map((point, i) => (
        <li
          key={point.sticker}
          className={`flex flex-col items-center gap-2 text-center md:flex-row md:gap-2.5 md:px-7 md:text-start ${i > 0 ? "border-s border-line" : ""}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- decorative SVG sticker */}
          <img
            src={stickerSrc(point.sticker)}
            alt=""
            width={26}
            height={26}
            className="size-[26px]"
            draggable={false}
          />
          <span
            className={`px-1 text-[12.5px] leading-snug text-ink md:px-0 md:text-[15px] ${font}`}
          >
            {point.label}
          </span>
        </li>
      ))}
    </ul>
  );
}

function CtaRow({ lang, copy, font }: Ctx) {
  return (
    <div className="mt-2 flex w-full flex-col items-center gap-4 whitespace-nowrap md:w-auto md:flex-row md:gap-6">
      <Link
        href={`/${lang}/register`}
        className={`group inline-flex w-full max-w-[22rem] items-center justify-center gap-2.5 rounded-full bg-rose-600 px-6 py-4 md:w-auto md:max-w-none md:py-3.5 text-[15px] font-medium leading-none text-white shadow-[0_1px_2px_rgba(94,22,49,0.2),0_8px_24px_-10px_rgba(214,51,108,0.55),inset_0_1px_0_rgba(255,255,255,0.16)] transition-[background-color,transform] duration-200 hover:bg-rose-700 active:scale-[0.97] ${FOCUS} ${font}`}
      >
        {copy.cta}
        <ArrowIcon />
      </Link>
      <a
        href="#how"
        className={`rounded-sm text-[15px] text-muted underline decoration-line underline-offset-[6px] transition-colors hover:text-rose-700 hover:decoration-rose-300 ${FOCUS} ${font}`}
      >
        {copy.secondary}
      </a>
    </div>
  );
}

function Hint({ base, font }: Ctx) {
  return (
    <p className={`text-[12.5px] text-subtle ${font}`}>
      <span className="max-md:hidden">{base.hint}</span>
      <span className="md:hidden">{base.hintTouch}</span>
    </p>
  );
}

function ArrowIcon(): ReactNode {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
