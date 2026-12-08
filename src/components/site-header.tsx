import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { LanguageSwitcher } from "./language-switcher";
import { PRIMARY_BUTTON } from "./styles";

interface SiteHeaderProps {
  lang: Locale;
  dict: Dictionary;
}

export function sectionLinks(lang: Locale, dict: Dictionary) {
  return [
    { href: `/${lang}#how`, label: dict.nav.howItWorks },
    { href: `/${lang}#levels`, label: dict.nav.levels },
    { href: `/${lang}#plans`, label: dict.nav.plans },
    { href: `/${lang}#faq`, label: dict.nav.faq },
  ];
}

export function SiteHeader({ lang, dict }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white/90 backdrop-blur-md supports-[backdrop-filter]:bg-white/80">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <BrandLogo lang={lang} />
        <nav aria-label={dict.footer.sections} className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {sectionLinks(lang, dict).map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="rounded-full px-3 py-2 text-[0.95rem] font-semibold text-muted transition-colors hover:bg-brand-soft hover:text-brand-dark"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <LanguageSwitcher current={lang} />
          <Link href={`/${lang}/register`} className={`${PRIMARY_BUTTON} h-10 whitespace-nowrap px-4 text-sm sm:text-base`}>
            {dict.nav.register}
          </Link>
        </div>
      </div>
    </header>
  );
}

// Name in both languages at once: Arabic on top, Spanish below and smaller.
function BrandLogo({ lang }: { lang: Locale }) {
  return (
    <Link href={`/${lang}`} className="flex flex-col items-start rounded-lg leading-none">
      <span lang="ar" dir="rtl" className="whitespace-nowrap text-lg font-extrabold text-brand sm:text-xl">
        {SITE_CONFIG.brandName.ar}
      </span>
      <span lang="es" dir="ltr" className="mt-1 whitespace-nowrap text-xs font-bold tracking-wide text-muted">
        {SITE_CONFIG.brandName.es}
      </span>
    </Link>
  );
}
