import type { Locale } from "@/i18n/config";
import type { StickerName } from "../stickers";

export const HERO_VERSIONS = ["v1", "v2"] as const;
export type HeroVersion = (typeof HERO_VERSIONS)[number];

export const isHeroVersion = (value: string): value is HeroVersion =>
  (HERO_VERSIONS as readonly string[]).includes(value);

export interface HeroPoint {
  sticker: StickerName;
  label: string;
}

interface VersionsCopy {
  eyebrow: string;
  /** Headline in two parts; the second part is set in pink. */
  headlineStart: string;
  headlineAccent: string;
  subtitle: string;
  cta: string;
  secondary: string;
  points: readonly HeroPoint[];
}

// Real facts only: the same promises the live site makes (levels, videos, live classes, certificate).
export const VERSIONS_COPY = {
  ar: {
    eyebrow: "دروس إسبانية بشرحٍ عربي · من A1 إلى C2",
    headlineStart: "تعلّمي الإسبانية بلغتكِ،",
    headlineAccent: "خطوةً بخطوة.",
    subtitle:
      "دروس مصوّرة مرتّبة من المستوى الأول حتى الأخير، وحصص مباشرة مع سارة، من هاتفكِ وأينما كنتِ.",
    cta: "ابدئي من A1",
    secondary: "كيف تعمل المنصة",
    points: [
      { sticker: "open-book", label: "دروس مصوّرة بالترتيب" },
      { sticker: "speech-balloon", label: "حصص مباشرة مع سارة" },
      { sticker: "graduation-cap", label: "شهادة عند إكمال المستوى" },
    ],
  },
  es: {
    eyebrow: "Clases de español explicadas en árabe · A1 a C2",
    headlineStart: "Aprende español en tu idioma,",
    headlineAccent: "paso a paso.",
    subtitle:
      "Vídeos ordenados del primer nivel al último y clases en directo con Sara, desde tu móvil y estés donde estés.",
    cta: "Empieza por A1",
    secondary: "Cómo funciona",
    points: [
      { sticker: "open-book", label: "Vídeos ordenados" },
      { sticker: "speech-balloon", label: "Clases en directo con Sara" },
      { sticker: "graduation-cap", label: "Certificado por nivel" },
    ],
  },
} satisfies Record<Locale, VersionsCopy>;
