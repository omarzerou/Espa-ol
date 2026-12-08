// Copy for the "Levels" section variations. Which levels are open comes from config/levels.ts.
import type { StickerName } from "@/components/heroes/sticker-type/stickers";
import type { LevelCode } from "@/config/levels";
import type { Locale } from "@/i18n/config";

export interface LevelText {
  name: string;
  /** What you can do at this level (CEFR "can-do" in plain words). */
  canDo: string;
}

export interface LevelsCopy {
  eyebrow: string;
  title: string;
  lead: string;
  available: string;
  soon: string;
  note: string;
  cta: string;
  levels: Record<LevelCode, LevelText>;
}

/** One sticker per level: from the first "¡Hola!" to the graduation cap. */
export const LEVEL_STICKERS: Record<LevelCode, StickerName> = {
  A1: "sun",
  A2: "hot-beverage",
  B1: "airplane",
  B2: "world-map",
  C1: "books",
  C2: "graduation-cap",
};

export const LEVELS_COPY = {
  ar: {
    eyebrow: "من A1 إلى C2",
    title: "المستويات",
    lead: "لكل مستوى دروس مرتّبة. يُفتح الدرس التالي عندما تُكملين الذي قبله.",
    available: "متاح الآن",
    soon: "قريباً",
    note: "A1 وA2 متاحان الآن، وباقي المستويات قيد التحضير.",
    cta: "ابدئي من A1",
    levels: {
      A1: { name: "مبتدئ", canDo: "تقدّمين نفسكِ، وتحيّين، وتطرحين أسئلة بسيطة." },
      A2: { name: "أساسي", canDo: "تتحدّثين عن يومكِ، وتتسوّقين، وتطلبين في المقهى." },
      B1: { name: "متوسط", canDo: "تتدبّرين أمركِ في السفر، وتحكين تجاربكِ." },
      B2: { name: "فوق المتوسط", canDo: "تتابعين المسلسلات وتناقشين بثقة." },
      C1: { name: "متقدّم", canDo: "تعبّرين بطلاقة في العمل والدراسة." },
      C2: { name: "متمكّن", canDo: "تفهمين كل شيء تقريباً وتعبّرين بدقّة." },
    },
  },
  es: {
    eyebrow: "DE A1 A C2",
    title: "Niveles",
    lead: "Cada nivel tiene sus clases en orden. La siguiente se abre cuando terminas la anterior.",
    available: "Disponible",
    soon: "Próximamente",
    note: "A1 y A2 ya están disponibles; el resto, en preparación.",
    cta: "Empieza por A1",
    levels: {
      A1: { name: "Principiante", canDo: "Te presentas, saludas y haces preguntas sencillas." },
      A2: { name: "Básico", canDo: "Hablas de tu día, compras y pides en una cafetería." },
      B1: { name: "Intermedio", canDo: "Te defiendes viajando y cuentas tus experiencias." },
      B2: { name: "Intermedio alto", canDo: "Sigues series y debates con soltura." },
      C1: { name: "Avanzado", canDo: "Te expresas con fluidez en el trabajo y los estudios." },
      C2: { name: "Maestría", canDo: "Entiendes casi todo y te expresas con precisión." },
    },
  },
} satisfies Record<Locale, LevelsCopy>;
