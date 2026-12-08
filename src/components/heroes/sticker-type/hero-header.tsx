import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { STICKER_TYPE_COPY } from "./copy";
import { LocaleSwitch } from "./locale-switch";
import { ReplayButton } from "./replay-button";

const MONO = "font-[family-name:var(--font-plex-mono)] text-[10.5px] uppercase tracking-[0.2em]";
const ARABIC = "font-[family-name:var(--font-plex-arabic)] text-[12px]";
const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-rose-700";

export function HeroHeader({ lang }: { lang: Locale }) {
  const copy = STICKER_TYPE_COPY[lang];
  const isArabic = lang === "ar";

  return (
    <header className="relative z-20 border-b border-line">
      <nav className="mx-auto grid h-16 grid-cols-[1fr_auto_1fr] items-center px-8">
        <Link
          href={`/${lang}`}
          dir="ltr"
          className={`justify-self-start rounded-sm font-[family-name:var(--font-instrument-serif)] text-[26px] leading-none text-rose-900 transition-opacity hover:opacity-75 ${FOCUS}`}
        >
          Sara<span className="text-rose-600">.</span>
        </Link>

        <p className="flex items-center gap-2.5 whitespace-nowrap">
          <span dir="ltr" lang="es" className={`${MONO} text-muted`}>
            {copy.brandLine}
          </span>
          <span aria-hidden className="text-subtle">
            ·
          </span>
          <span className={`text-rose-600 ${isArabic ? ARABIC : MONO}`}>{copy.hint}</span>
        </p>

        <div className="flex items-center gap-3 justify-self-end">
          <LocaleSwitch
            current={lang}
            label={copy.switchTo}
            className={`rounded-sm px-1.5 py-1 text-muted transition-colors hover:text-rose-700 ${FOCUS} ${
              isArabic ? `${MONO} tracking-[0.16em]` : ARABIC
            }`}
          />
          <ReplayButton label={copy.replay} />
          <Link
            href={`/${lang}/register`}
            className={`rounded-[4px] bg-rose-600 px-3.5 py-2 leading-none text-white shadow-[0_1px_2px_rgba(94,22,49,0.18)] transition-[background-color,transform] duration-200 hover:bg-rose-700 active:scale-[0.97] ${FOCUS} ${
              isArabic ? `${ARABIC} font-medium` : `${MONO} font-medium`
            }`}
          >
            {copy.register}
          </Link>
        </div>
      </nav>
    </header>
  );
}
