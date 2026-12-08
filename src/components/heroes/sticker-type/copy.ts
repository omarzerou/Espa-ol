import type { Locale } from "@/i18n/config";

export interface NavLink {
  /** Anchor of the section on the landing page (sections are not built yet). */
  id: string;
  label: string;
}

interface StickerTypeCopy {
  /** Visually hidden h1 text (SEO + screen readers), read after the word "Español". */
  heading: string;
  /** Section links in the header, in reading order. */
  nav: readonly NavLink[];
  navLabel: string;
  hint: string;
  /** Same hint for touch screens. */
  hintTouch: string;
  register: string;
  /** Sign-in link beside the register button. */
  login: string;
  replay: string;
  loading: string;
  /** Under the giant word: its Arabic translation, like a dictionary entry. Always Arabic. */
  gloss: string;
  title: string;
  subtitle: string;
  cta: string;
  /** Label shown on the language switch (the language you switch TO). */
  switchTo: string;
}

export const STICKER_TYPE_COPY = {
  ar: {
    heading: "تعلّمي الإسبانية مع سارة",
    nav: [
      { id: "how", label: "كيف تعمل المنصة" },
      { id: "levels", label: "المستويات" },
      { id: "reviews", label: "آراء الطالبات" },
      { id: "plans", label: "الاشتراكات" },
      { id: "faq", label: "لديكِ سؤال؟" },
    ],
    navLabel: "أقسام الصفحة",
    hint: "مرّري المؤشر فوق الحروف",
    hintTouch: "المسي الحروف",
    register: "سجّلي الآن",
    login: "دخول",
    replay: "أعيدي العرض",
    loading: "نجهّز درسكِ",
    gloss: "الإسبانية",
    title: "تعلّميها بسهولة، وبشرحٍ عربيٍّ واضح.",
    subtitle:
      "دروس مصوّرة مرتّبة من A1 إلى C2، وحصص مباشرة مع سارة، من هاتفكِ وأينما كنتِ.",
    cta: "ابدئي من A1",
    switchTo: "ES",
  },
  es: {
    heading: "Aprende español con Sara",
    nav: [
      { id: "how", label: "Cómo funciona" },
      { id: "levels", label: "Niveles" },
      { id: "reviews", label: "Opiniones" },
      { id: "plans", label: "Planes" },
      { id: "faq", label: "Preguntas" },
    ],
    navLabel: "Secciones de la página",
    hint: "Pasa el ratón sobre las letras",
    hintTouch: "Toca las letras",
    register: "Regístrate",
    login: "Entrar",
    replay: "Repetir la animación",
    loading: "PREPARANDO TU CLASE",
    gloss: "الإسبانية",
    title: "Apréndelo fácil, explicado en árabe.",
    subtitle:
      "Vídeos ordenados de A1 a C2 y clases en directo con Sara, desde tu móvil.",
    cta: "Empieza por A1",
    switchTo: "عربي",
  },
} satisfies Record<Locale, StickerTypeCopy>;
