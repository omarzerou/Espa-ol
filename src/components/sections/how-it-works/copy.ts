// Copy for the "How it works" section variations. Arabic speaks to women (feminine forms), like the hero.
import type { Locale } from "@/i18n/config";
import type { StickerName } from "@/components/heroes/sticker-type/stickers";

export interface HowStep {
  /** Short mono label: always Spanish (Latin), like the hero chips. */
  tag: string;
  title: string;
  text: string;
  /** Hero sticker first, then the small ones that peek out. */
  stickers: readonly [StickerName, ...StickerName[]];
}

export interface HowCopy {
  eyebrow: string;
  title: string;
  lead: string;
  cta: string;
  steps: readonly [HowStep, HowStep, HowStep];
  /** Text inside the small product mock-ups (variation 3). */
  mock: {
    emailLabel: string;
    email: string;
    signUp: string;
    chatHello: string;
    chatReply: string;
    level: string;
    lessons: readonly [string, string, string];
    progress: string;
  };
}

const STICKERS = {
  account: ["love-letter", "sparkles", "fountain-pen"],
  whatsapp: ["mobile-phone", "speech-balloon", "hibiscus"],
  learn: ["open-book", "graduation-cap", "glowing-star"],
} as const satisfies Record<string, readonly [StickerName, ...StickerName[]]>;

export const HOW_COPY = {
  ar: {
    eyebrow: "ثلاث خطوات فقط",
    title: "كيف تعمل المنصة",
    lead: "بلا تعقيد: تسجّلين، نتحدّث قليلاً عبر واتساب، ثم تبدئين.",
    cta: "سجّلي الآن",
    steps: [
      { tag: "REGISTRO", title: "أنشئي حسابكِ", text: "سجّلي في دقيقة واحدة ببريدكِ الإلكتروني.", stickers: STICKERS.account },
      { tag: "WHATSAPP", title: "تواصلي معنا عبر واتساب", text: "نحدّد مستواكِ معاً وتختارين الاشتراك المناسب لكِ.", stickers: STICKERS.whatsapp },
      { tag: "LAS CLASES", title: "ابدئي التعلّم", text: "تُفتح لكِ الدروس واحداً تلو الآخر وتتابعين تقدّمكِ.", stickers: STICKERS.learn },
    ],
    mock: {
      emailLabel: "البريد الإلكتروني",
      email: "maria@correo.com",
      signUp: "إنشاء الحساب",
      // ⁦…⁩ isolate the Spanish so "¡…!" keeps its order inside Arabic text.
      chatHello: "⁦¡Hola!⁩ أريد أن أبدأ",
      chatReply: "أهلاً! لنحدّد مستواكِ معاً",
      level: "A1 · مبتدئة",
      lessons: ["⁦¡Hola!⁩ التحية", "Los números", "La familia"],
      progress: "التقدّم",
    },
  },
  es: {
    eyebrow: "SOLO TRES PASOS",
    title: "Cómo funciona",
    lead: "Sin complicaciones: te registras, hablamos un momento por WhatsApp y empiezas.",
    cta: "Regístrate",
    steps: [
      { tag: "REGISTRO", title: "Crea tu cuenta", text: "Regístrate en un minuto con tu email.", stickers: STICKERS.account },
      { tag: "WHATSAPP", title: "Háblanos por WhatsApp", text: "Vemos juntas tu nivel y eliges el plan que quieras.", stickers: STICKERS.whatsapp },
      { tag: "LAS CLASES", title: "Empieza a aprender", text: "Las clases se desbloquean una a una y ves tu progreso.", stickers: STICKERS.learn },
    ],
    mock: {
      emailLabel: "Email",
      email: "maria@correo.com",
      signUp: "Crear cuenta",
      chatHello: "¡Hola! Quiero empezar",
      chatReply: "¡Hola! Vemos tu nivel juntas",
      level: "A1 · Principiante",
      lessons: ["¡Hola! Saludos", "Los números", "La familia"],
      progress: "Progreso",
    },
  },
} satisfies Record<Locale, HowCopy>;
