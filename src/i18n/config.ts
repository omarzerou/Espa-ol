export const LOCALES = ["ar", "es"] as const;
export type Locale = (typeof LOCALES)[number];

// La web entra siempre en árabe (darija); el usuario puede cambiar a español.
export const DEFAULT_LOCALE: Locale = "ar";

export const LOCALE_DIRECTION: Record<Locale, "rtl" | "ltr"> = {
  ar: "rtl",
  es: "ltr",
};

export const LOCALE_LABEL: Record<Locale, string> = {
  ar: "العربية",
  es: "Español",
};

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}
