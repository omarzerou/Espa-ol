import type { Locale } from "@/i18n/config";

interface StickerTypeCopy {
  /** Visually hidden h1 text (SEO + screen readers), read after the word "Español". */
  heading: string;
  /** Header centre: brand line (always Latin) + hover hint (accent). */
  brandLine: string;
  hint: string;
  register: string;
  replay: string;
  loading: string;
  tagline: string;
  cta: string;
  /** Label shown on the language switch (the language you switch TO). */
  switchTo: string;
}

export const STICKER_TYPE_COPY = {
  ar: {
    heading: "تعلّمي الإسبانية مع سارة",
    brandLine: "ESPAÑOL CON SARA",
    hint: "مرّري المؤشر فوق الحروف",
    register: "سجّلي الآن",
    replay: "أعيدي العرض",
    loading: "نجهّز درسكِ",
    tagline: "الإسبانية بشرح عربي واضح، من A1 إلى C2، مع سارة.",
    cta: "ابدئي من A1",
    switchTo: "ES",
  },
  es: {
    heading: "Aprende español con Sara",
    brandLine: "ESPAÑOL CON SARA",
    hint: "PASA EL RATÓN SOBRE LAS LETRAS",
    register: "REGÍSTRATE",
    replay: "Repetir la animación",
    loading: "PREPARANDO TU CLASE",
    tagline: "Español explicado en árabe, de A1 a C2, con Sara.",
    cta: "Empieza por A1",
    switchTo: "عربي",
  },
} satisfies Record<Locale, StickerTypeCopy>;
