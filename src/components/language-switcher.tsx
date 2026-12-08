"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LOCALES, LOCALE_LABEL, type Locale } from "@/i18n/config";

interface LanguageSwitcherProps {
  current: Locale;
}

// Cambia el primer segmento de la URL (/ar/... <-> /es/...) manteniendo la página.
export function LanguageSwitcher({ current }: LanguageSwitcherProps) {
  const pathname = usePathname();
  const target = LOCALES.find((locale) => locale !== current) ?? current;
  const rest = pathname.split("/").slice(2).join("/");
  const href = `/${target}${rest ? `/${rest}` : ""}`;

  return (
    <Link
      href={href}
      lang={target}
      className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-2xl border-2 border-line px-3 text-sm font-semibold text-ink transition-colors hover:border-brand hover:text-brand-dark"
    >
      <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4 shrink-0">
        <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M2.5 10h15M10 2.5c2 2.2 3 4.7 3 7.5s-1 5.3-3 7.5c-2-2.2-3-4.7-3-7.5s1-5.3 3-7.5z" stroke="currentColor" strokeWidth="1.5" />
      </svg>
      {LOCALE_LABEL[target]}
    </Link>
  );
}
