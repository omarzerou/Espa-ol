// Copy for the testimonials section ("ماذا تقول طالباتنا"). The review texts themselves come
// from the site dictionaries (single source of truth); this file adds the design-specific bits.
import type { Locale } from "@/i18n/config";

export interface Review {
  text: string;
  dir: "rtl" | "ltr";
}

/** Extra data per review, in dictionary order. */
export interface ReviewExtra {
  /** File name in /public/stickers (without .svg). */
  sticker: string;
  /** Phrase inside the text that gets the highlighter mark (must be an exact substring). */
  highlight: Record<Locale, string>;
  /** Vocabulary chip, same idea as the hero's hover chips. */
  chip: { es: string; ar: string };
  /** Small tilt for stickers and notes, deterministic so server and client agree. */
  tilt: number;
}

export const REVIEW_EXTRAS: readonly ReviewExtra[] = [
  {
    sticker: "love-letter",
    highlight: { ar: "lhissa lowela dazet mziiiiunaa bezzaaaf", es: "La primera clase fue genial" },
    chip: { es: "GRACIAS", ar: "شكرًا" },
    tilt: -2.2,
  },
  {
    sticker: "bouquet",
    highlight: { ar: "راضية تمام الرضى", es: "muy satisfecha" },
    chip: { es: "EL CURSO", ar: "الدورة" },
    tilt: 1.6,
  },
  {
    sticker: "open-book",
    highlight: { ar: "استفدت الكثيييير", es: "He aprendido muchísimo" },
    chip: { es: "APRENDER", ar: "التعلّم" },
    tilt: -1.2,
  },
  {
    sticker: "graduation-cap",
    highlight: { ar: "أسلوب الشرح", es: "cómo explica" },
    chip: { es: "LA PROFESORA", ar: "الأستاذة" },
    tilt: 2.1,
  },
];

export const TESTIMONIALS_COPY = {
  ar: {
    eyebrow: "آراء حقيقية",
    title: ["ماذا تقول ", "طالباتنا"],
    subtitle: "آراء حقيقية من طالبات دورة المستوى A1.",
    author: "طالبة",
    rating: "التقييم 5 من 5",
    cta: "ابدئي من A1",
  },
  es: {
    eyebrow: "OPINIONES REALES",
    title: ["Lo que dicen nuestras ", "alumnas"],
    subtitle: "Opiniones reales de alumnas del curso A1, traducidas del árabe.",
    author: "Alumna",
    rating: "Valoración 5 de 5",
    cta: "Empieza por A1",
  },
} as const satisfies Record<Locale, Record<string, string | readonly [string, string]>>;

export type TestimonialsText = (typeof TESTIMONIALS_COPY)[Locale];

/** Everything the section needs, built on the server from the dictionaries. */
export interface TestimonialsData {
  lang: Locale;
  copy: TestimonialsText;
  reviews: readonly Review[];
}

export const stickerPath = (name: string) => `/stickers/${name}.svg`;
