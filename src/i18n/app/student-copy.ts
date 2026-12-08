import type { Locale } from "@/i18n/config";

// Texts of the student panel (lessons and live classes).
const AR = {
  nav: { home: "الرئيسية", lessons: "الدروس", live: "المباشر" },
  home: {
    progress: "تقدّمكِ",
    of: "من",
    lessonsDone: "دروس مكتملة",
    continue: "تابعي الدروس",
    nextLive: "الحصة المباشرة القادمة",
    noLive: "لا توجد حصص مباشرة مبرمجة حالياً.",
  },
  lessons: {
    title: "دروس المستوى",
    empty: "لا توجد دروس لهذا المستوى بعد.",
    done: "مكتمل",
    back: "كل الدروس",
    videoSoon: "الفيديو قيد التحضير. سيظهر هنا قريباً.",
    markDone: "علّمي الدرس كمكتمل",
    markUndone: "إلغاء الإكمال",
    next: "الدرس التالي",
  },
  live: {
    title: "الحصص المباشرة",
    proOnlyTitle: "الحصص المباشرة متاحة في خطة برو",
    proOnlyText: "مع برو تحضرين حصصاً مباشرة مع الأستاذة في مجموعات صغيرة. اسألينا عبر واتساب.",
    proWhatsapp: "مرحباً، أريد معرفة المزيد عن خطة برو.",
    empty: "لا توجد حصص مباشرة مبرمجة لمستواكِ حالياً.",
    join: "دخول الحصة",
    opensAt: "يُفتح الرابط قبل الحصة بـ 10 دقائق",
    minutes: "دقيقة",
    noLink: "الرابط غير متوفر بعد",
  },
};

export type StudentCopy = typeof AR;

const ES: StudentCopy = {
  nav: { home: "Inicio", lessons: "Lecciones", live: "Directos" },
  home: {
    progress: "Tu progreso",
    of: "de",
    lessonsDone: "lecciones completadas",
    continue: "Seguir con las lecciones",
    nextLive: "Próxima clase en directo",
    noLive: "Ahora mismo no hay clases en directo programadas.",
  },
  lessons: {
    title: "Lecciones del nivel",
    empty: "Aún no hay lecciones para este nivel.",
    done: "Hecha",
    back: "Todas las lecciones",
    videoSoon: "El vídeo está en preparación. Aparecerá aquí muy pronto.",
    markDone: "Marcar como hecha",
    markUndone: "Desmarcar",
    next: "Siguiente lección",
  },
  live: {
    title: "Clases en directo",
    proOnlyTitle: "Las clases en directo son del plan Pro",
    proOnlyText: "Con Pro asistes a clases en directo con la profesora en grupos pequeños. Pregúntanos por WhatsApp.",
    proWhatsapp: "Hola, quiero saber más sobre el plan Pro.",
    empty: "Ahora mismo no hay clases en directo para tu nivel.",
    join: "Entrar a la clase",
    opensAt: "El enlace se abre 10 minutos antes de la clase",
    minutes: "min",
    noLink: "Enlace aún no disponible",
  },
};

export const STUDENT_COPY: Record<Locale, StudentCopy> = { ar: AR, es: ES };
