import type { Locale } from "@/i18n/config";

// Dates are shown with Latin digits in both languages (Moroccan usage).
const INTL_LOCALE: Record<Locale, string> = { ar: "ar-MA-u-nu-latn", es: "es-ES" };

export function formatDate(iso: string | null | undefined, lang: Locale): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat(INTL_LOCALE[lang], { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));
}

export function formatDateTime(iso: string | null | undefined, lang: Locale): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat(INTL_LOCALE[lang], {
    day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
  }).format(new Date(iso));
}

/** yyyy-mm-dd for <input type="date">. */
export function toDateInput(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Whole numbers with the locale's grouping (Latin digits in both languages). */
export function formatNumber(value: number, lang: Locale): string {
  return new Intl.NumberFormat(INTL_LOCALE[lang]).format(value);
}

/** An amount of money; `compact` turns 4100 into "4,1 k" for chart labels. */
export function formatMoney(value: number, currency: string, lang: Locale, compact = false): string {
  try {
    return new Intl.NumberFormat(INTL_LOCALE[lang], {
      style: "currency",
      currency,
      maximumFractionDigits: compact ? 1 : 0,
      notation: compact ? "compact" : "standard",
    }).format(value);
  } catch {
    // Unknown currency code typed in by hand: show it as plain text.
    return `${formatNumber(Math.round(value), lang)} ${currency}`;
  }
}

/** Short month name ("dic", "ديسمبر") for chart axes; `year` adds the year. */
export function formatMonth(date: Date, lang: Locale, year = false): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[lang], { month: "short", ...(year ? { year: "2-digit" } : {}), timeZone: "UTC" }).format(date);
}

/** Day and month only ("9 dic"), for compact tables. */
export function formatDayMonth(iso: string | null | undefined, lang: Locale): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat(INTL_LOCALE[lang], { day: "numeric", month: "short" }).format(new Date(iso));
}
