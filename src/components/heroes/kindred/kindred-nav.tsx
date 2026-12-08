import Link from "next/link";
import { LocaleToggle } from "@/components/heroes/shared/locale-toggle";
import type { Locale } from "@/i18n/config";
import type { KindredCopy } from "./copy";
import { BrandMark } from "./icons";

const FOCUS_RING = "outline-none focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-rose-700";
const QUIET_LINK = `rounded-sm text-ink/80 transition-colors duration-200 hover:text-ink active:text-ink/60 ${FOCUS_RING}`;
const LATIN_FONT = "font-[family-name:var(--font-inter)]";
const ARABIC_FONT = "font-[family-name:var(--font-plex-arabic)]";

// Centred single row, as in the reference: brand · links · language · pill.
export function KindredNav({ lang, copy }: { lang: Locale; copy: KindredCopy }) {
  return (
    <header className="relative z-[3] pt-9">
      <nav
        aria-label={copy.navLabel}
        className={`flex items-center justify-center gap-[clamp(18px,2.6vw,40px)] leading-none ${
          lang === "ar" ? "text-[14.5px]" : "text-[13.5px]"
        }`}
      >
        <Link
          href={`/${lang}`}
          className={`me-2.5 flex items-center gap-2 rounded-sm font-semibold text-ink ${
            lang === "ar" ? "text-[16px] tracking-normal" : "text-[15px] tracking-[-0.01em]"
          } ${FOCUS_RING}`}
        >
          <BrandMark className="shrink-0 text-ink" />
          {copy.brand}
        </Link>

        {copy.links.map((link) => (
          <Link key={link.hash} href={`/${lang}#${link.hash}`} className={QUIET_LINK}>
            {link.label}
          </Link>
        ))}

        {/* The toggle's label is in the other language, so it takes that language's typeface. */}
        <LocaleToggle current={lang} className={`${QUIET_LINK} ${lang === "ar" ? LATIN_FONT : ARABIC_FONT}`} />

        <Link
          href={`/${lang}/register`}
          className={`ms-2.5 rounded-full bg-ink px-[21px] py-2.5 font-medium text-white transition-[translate,background-color] duration-[250ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-px active:translate-y-0 active:bg-ink/90 ${FOCUS_RING}`}
        >
          {copy.signIn}
        </Link>
      </nav>
    </header>
  );
}
