import type { Locale } from "@/i18n/config";

// Counted words. Arabic has six plural forms (0, 1, 2, 3-10, 11-99, rest), Spanish two.
export type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };

const RULES: Record<Locale, Intl.PluralRules> = {
  ar: new Intl.PluralRules("ar"),
  es: new Intl.PluralRules("es"),
};

/** The form for n, with "{n}" replaced by the number. */
export function plural(lang: Locale, n: number, forms: PluralForms): string {
  const form = forms[RULES[lang].select(n)] ?? forms.other;
  return form.replaceAll("{n}", String(n));
}
