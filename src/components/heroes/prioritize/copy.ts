import type { Locale } from "@/i18n/config";

export interface PrioritizeCopy {
  brand: string;
  homeLabel: string;
  navLabel: string;
  nav: ReadonlyArray<{ label: string; hash: "how" | "levels" | "plans" | "faq" }>;
  signIn: string;
  register: string;
  headline: readonly [string, string];
  subtitle: string;
  cta: string;
  nextClass: { title: string; teacher: string; today: string };
  progress: {
    title: string;
    streak: string;
    rows: ReadonlyArray<{ badge: string; label: string; percent: number }>;
  };
  anywhere: { title: string };
}

// Spanish snippets that stay identical in both languages (always rendered dir="ltr" lang="es").
export const SPANISH_SNIPPETS = {
  note: ["Hoy aprendí:", "ser ≠ estar ✓", "¡Qué bonito!"],
  liveClass: "Clase en directo · A1",
  time: "19:00 – 20:00",
} as const;

export const PRIORITIZE_COPY = {
  ar: {
    brand: "الإسبانية مع سارة",
    homeLabel: "الصفحة الرئيسية",
    navLabel: "التنقّل الرئيسي",
    nav: [
      { label: "كيف تعمل المنصة", hash: "how" },
      { label: "المستويات", hash: "levels" },
      { label: "الاشتراكات", hash: "plans" },
      { label: "الأسئلة الشائعة", hash: "faq" },
    ],
    signIn: "تسجيل الدخول",
    register: "سجّلي الآن",
    headline: ["تعلّمي الإسبانية", "بلغتكِ، خطوة بخطوة"],
    subtitle: "دروس مصوّرة من A1 إلى C2 وحصص مباشرة مع سارة، بشرح عربي واضح.",
    cta: "ابدئي الآن",
    nextClass: { title: "الحصة القادمة", teacher: "مع الأستاذة سارة", today: "اليوم" },
    progress: {
      title: "تقدّمكِ",
      streak: "12 يوماً",
      rows: [
        { badge: "A1", label: "مبتدئ", percent: 80 },
        { badge: "A2", label: "أساسي", percent: 35 },
      ],
    },
    anywhere: { title: "تعلّمي من أي مكان" },
  },
  es: {
    brand: "Español con Sara",
    homeLabel: "Inicio",
    navLabel: "Navegación principal",
    nav: [
      { label: "Cómo funciona", hash: "how" },
      { label: "Niveles", hash: "levels" },
      { label: "Planes", hash: "plans" },
      { label: "Preguntas", hash: "faq" },
    ],
    signIn: "Iniciar sesión",
    register: "Regístrate",
    headline: ["Aprende español", "en tu idioma, paso a paso"],
    subtitle: "Vídeos de A1 a C2 y clases en directo con Sara, explicado en árabe.",
    cta: "Empieza ahora",
    nextClass: { title: "Próxima clase", teacher: "con la profe Sara", today: "Hoy" },
    progress: {
      title: "Tu progreso",
      streak: "12 días",
      rows: [
        { badge: "A1", label: "Principiante", percent: 80 },
        { badge: "A2", label: "Básico", percent: 35 },
      ],
    },
    anywhere: { title: "Aprende donde quieras" },
  },
} satisfies Record<Locale, PrioritizeCopy>;
