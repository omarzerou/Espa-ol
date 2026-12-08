import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { PrioritizeCopy } from "./copy";
import { HeaderLocaleLink } from "./header-locale-link";
import { BrandMark } from "./icons";

const HEADER_MARK_SIZE = 28;

const quietLink =
  "rounded-md text-[14px] text-muted transition-colors duration-200 hover:text-ink active:text-rose-700";

export function HeroHeader({ lang, copy }: { lang: Locale; copy: PrioritizeCopy }) {
  return (
    <header className="relative z-20 flex h-16 shrink-0 items-center justify-between px-8">
      <Link href={`/${lang}`} aria-label={copy.homeLabel} className="flex items-center gap-2.5 rounded-lg">
        <BrandMark size={HEADER_MARK_SIZE} />
        <span className="text-[16.5px] font-semibold tracking-[-0.01em] text-ink">{copy.brand}</span>
      </Link>

      <nav aria-label={copy.navLabel} className="absolute start-1/2 -translate-x-1/2 rtl:translate-x-1/2">
        <ul className="flex items-center gap-10">
          {copy.nav.map((item) => (
            <li key={item.hash}>
              <Link href={`/${lang}#${item.hash}`} className={quietLink}>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex items-center gap-7">
        <HeaderLocaleLink lang={lang} className={`flex items-center gap-1.5 ${quietLink}`} />
        <Link href={`/${lang}/register`} className={quietLink}>
          {copy.signIn}
        </Link>
        <Link
          href={`/${lang}/register`}
          className="inline-flex h-10 items-center rounded-xl border border-line bg-white px-4.5 text-[14px] font-medium text-ink shadow-[0_1px_2px_rgb(84_32_56/0.06),0_2px_6px_-2px_rgb(84_32_56/0.08)] transition-[translate,box-shadow,background-color] duration-200 hover:-translate-y-px hover:shadow-[0_1px_2px_rgb(84_32_56/0.06),0_6px_14px_-6px_rgb(84_32_56/0.16)] active:translate-y-0 active:bg-rose-50"
        >
          {copy.register}
        </Link>
      </div>
    </header>
  );
}
