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
