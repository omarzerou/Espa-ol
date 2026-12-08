import type { Locale } from "@/i18n/config";

export type FeatureIconName = "videos" | "live" | "groups" | "arabic" | "certificate" | "phone";

export interface KindredCopy {
  brand: string;
  navLabel: string;
  links: ReadonlyArray<{ label: string; hash: "how" | "levels" | "plans" | "faq" }>;
  signIn: string;
  headline: readonly [string, string];
  subline: string;
  cta: string;
  featuresLabel: string;
  features: ReadonlyArray<{ icon: FeatureIconName; label: string }>;
}

export const KINDRED_COPY = {
  ar: {
    brand: "الإسبانية مع سارة",
    navLabel: "التنقّل الرئيسي",
    links: [
      { label: "كيف تعمل المنصة", hash: "how" },
      { label: "المستويات", hash: "levels" },
      { label: "الاشتراكات", hash: "plans" },
      { label: "الأسئلة الشائعة", hash: "faq" },
    ],
    signIn: "تسجيل الدخول",
    headline: ["نُقرّب الإسبانية", "إلى لغتكِ."],
    subline: "دروس مرتّبة من A1 إلى C2 وحصص مباشرة مع سارة، بشرح عربي واضح.",
    cta: "ابدئي معنا",
    featuresLabel: "ما ستجدينه في الدورة",
    features: [
      { icon: "videos", label: "دروس مصوّرة" },
      { icon: "live", label: "حصص مباشرة" },
      { icon: "groups", label: "مجموعات صغيرة" },
      { icon: "arabic", label: "شرح بالعربية" },
      { icon: "certificate", label: "شهادة لكل مستوى" },
      { icon: "phone", label: "من هاتفكِ" },
    ],
  },
  es: {
    brand: "Español con Sara",
    navLabel: "Navegación principal",
    links: [
      { label: "Cómo funciona", hash: "how" },
      { label: "Niveles", hash: "levels" },
      { label: "Planes", hash: "plans" },
      { label: "Preguntas", hash: "faq" },
    ],
    signIn: "Iniciar sesión",
    headline: ["Acercamos el español", "a tu idioma."],
    subline: "Clases en orden de A1 a C2 y en directo con Sara, explicadas en árabe.",
    cta: "Empieza con Sara",
    featuresLabel: "Lo que incluye el curso",
    features: [
      { icon: "videos", label: "Vídeos en orden" },
      { icon: "live", label: "Clases en directo" },
      { icon: "groups", label: "Grupos pequeños" },
      { icon: "arabic", label: "Explicado en árabe" },
      { icon: "certificate", label: "Certificado por nivel" },
      { icon: "phone", label: "Desde tu móvil" },
    ],
  },
} as const satisfies Record<Locale, KindredCopy>;
