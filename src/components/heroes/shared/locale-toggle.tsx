"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { LOCALES, LOCALE_LABEL, type Locale } from "@/i18n/config";

interface LocaleToggleProps {
  current: Locale;
  className?: string;
  // Optional custom content. From a SERVER component pass plain nodes (functions can't cross into a
  // client component); the render-prop form only works when the caller is itself a client component.
  children?: ReactNode | ((targetLabel: string, target: Locale) => ReactNode);
}

// Unstyled language switch for the hero variations: same URL, other language (/ar/... <-> /es/...).
// Each variation styles it to match its own header.
export function LocaleToggle({
  current,
  className,
  children,
}: LocaleToggleProps) {
  const pathname = usePathname();
  const target = LOCALES.find((locale) => locale !== current) ?? current;
  const rest = pathname.split("/").slice(2).join("/");
  const href = `/${target}${rest ? `/${rest}` : ""}`;
  const label = LOCALE_LABEL[target];

  return (
    <Link href={href} lang={target} hrefLang={target} className={className}>
      {typeof children === "function"
        ? children(label, target)
        : (children ?? label)}
    </Link>
  );
}
