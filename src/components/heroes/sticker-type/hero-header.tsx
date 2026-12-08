import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";
import type { Locale } from "@/i18n/config";
import { STICKER_TYPE_COPY } from "./copy";
import { LocaleSwitch } from "./locale-switch";
import { ReplayButton } from "./replay-button";

const MONO =
  "font-[family-name:var(--font-plex-mono)] text-[10.5px] uppercase tracking-[0.2em]";
const ARABIC = "font-[family-name:var(--font-plex-arabic)]";
const LATIN = "font-[family-name:var(--font-inter)] tracking-[-0.005em]";
const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-rose-700";

export function HeroHeader({ lang, copy: edited }: { lang: Locale; copy?: (typeof STICKER_TYPE_COPY)[Locale] }) {
  const copy = edited ?? STICKER_TYPE_COPY[lang];
  const isArabic = lang === "ar";
  const textFont = isArabic ? ARABIC : LATIN;

  return (
    <header className="relative z-20">
      <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between px-5 md:grid md:h-[76px] md:grid-cols-[1fr_auto_1fr] md:px-10">
        <BrandMark lang={lang} />

        <nav aria-label={copy.navLabel} className="max-md:hidden">
          <ul className="flex items-center gap-1">
            {copy.nav.map((link) => (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  className={`relative rounded-full px-3.5 py-2 text-[14px] text-muted transition-colors duration-200 hover:text-rose-800 ${FOCUS} ${textFont}`}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2 justify-self-end">
          <LocaleSwitch
            current={lang}
            label={copy.switchTo}
            className={`rounded-sm px-2 py-1 text-muted transition-colors hover:text-rose-700 ${FOCUS} ${
              isArabic ? `${MONO} tracking-[0.16em]` : `${ARABIC} text-[13px]`
            }`}
          />
          <span className="contents max-md:hidden">
            <ReplayButton label={copy.replay} />
          </span>
          <Link
            href={`/${lang}/login`}
            className={`ms-1 whitespace-nowrap rounded-full px-3 py-2.5 text-[14px] font-medium leading-none text-rose-900 ring-1 ring-rose-200 transition-[background-color,box-shadow] duration-200 hover:bg-rose-50 hover:ring-rose-300 md:ms-2 md:px-4 ${FOCUS} ${textFont}`}
          >
            {copy.login}
          </Link>
          <Link
            href={`/${lang}/register`}
            className={`whitespace-nowrap rounded-full bg-rose-600 px-4 py-2.5 text-[14px] md:px-5 font-medium leading-none text-white shadow-[0_1px_2px_rgba(94,22,49,0.18),inset_0_1px_0_rgba(255,255,255,0.14)] transition-[background-color,transform] duration-200 hover:bg-rose-700 active:scale-[0.97] ${FOCUS} ${textFont}`}
          >
            {copy.register}
          </Link>
        </div>
      </div>
    </header>
  );
}

// The name in both languages, same visual size, stacked: Arabic on top, Spanish below.
function BrandMark({ lang }: { lang: Locale }) {
  return (
    <Link
      href={`/${lang}`}
      className={`group flex flex-col items-start gap-[3px] justify-self-start rounded-sm leading-none ${FOCUS}`}
    >
      <span
        lang="ar"
        dir="rtl"
        className={`${ARABIC} whitespace-nowrap text-[17px] font-semibold text-rose-900`}
      >
        {SITE_CONFIG.brandName.ar}
      </span>
      <span
        lang="es"
        dir="ltr"
        className="whitespace-nowrap font-[family-name:var(--font-instrument-serif)] text-[19px] leading-[0.9] text-rose-600 transition-colors group-hover:text-rose-700"
      >
        {SITE_CONFIG.brandName.es}
      </span>
    </Link>
  );
}
