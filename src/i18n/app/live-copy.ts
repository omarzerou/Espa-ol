import type { Locale } from "@/i18n/config";

// Texts of the student "Directos" page (live classes).
export interface LiveCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  tabs: { upcoming: string; past: string; mine: string };
  tabsLabel: string;
  today: string;
  tomorrow: string;
  ended: string;
  minutes: string;
  nowPill: string;
  signUp: string;
  signedUp: string;
  nextClass: string;
  selectedClass: string;
  liveNow: string;
  liveClass: string;
  days: string;
  hours: string;
  mins: string;
  linkOpens: string;
  teacher: string;
  levelGroup: string;
  myGroup: string;
  seats: string;
  description: string;
  descriptionPast: string;
  join: string;
  noLink: string;
  opensSoon: string;
  noRecording: string;
  addCalendar: string;
  signedUpNote: string;
  cancel: string;
  tipLabel: string;
  tip: string;
  empty: { upcoming: string; past: string; mine: string };
  emptyHint: { upcoming: string; past: string; mine: string };
  emptyDetail: string;
  proOnlyTitle: string;
  proOnlyText: string;
  proWhatsapp: string;
}

const ES: LiveCopy = {
  eyebrow: "Español con Sara",
  title: "Directos",
  subtitle: "Clases en vivo con Sara y sus grabaciones.",
  tabs: { upcoming: "Próximas", past: "Grabadas", mine: "Mis clases" },
  tabsLabel: "Filtrar clases",
  today: "hoy",
  tomorrow: "mañana",
  ended: "terminada",
  minutes: "min",
  nowPill: "Ahora",
  signUp: "Apuntarme",
  signedUp: "Apuntada",
  nextClass: "Próxima clase",
  selectedClass: "Clase",
  liveNow: "En directo ahora",
  liveClass: "Clase en directo",
  days: "días",
  hours: "horas",
  mins: "min",
  linkOpens: "El enlace se abre 10 minutos antes",
  teacher: "Profesora",
  levelGroup: "Nivel {level} · todo el nivel",
  myGroup: "Nivel {level} · tu grupo",
  seats: "Grupo de hasta {n} alumnas",
  description: "Clase en directo por videollamada. Entra desde aquí cuando se abra el enlace y trae tus dudas.",
  descriptionPast: "Esta clase ya ha terminado.",
  join: "Entrar ahora",
  noLink: "Enlace aún no disponible",
  opensSoon: "El enlace aún no está abierto",
  noRecording: "Esta clase no tiene grabación",
  addCalendar: "Al calendario",
  signedUpNote: "Apuntada en este dispositivo",
  cancel: "Quitarme",
  tipLabel: "Consejo de Sara",
  tip: "Prepara 2 preguntas antes de la clase: hablarás más.",
  empty: {
    upcoming: "No hay clases programadas",
    past: "Aún no hay clases grabadas",
    mine: "Todavía no te has apuntado a ninguna",
  },
  emptyHint: {
    upcoming: "Cuando Sara programe una clase para tu nivel, aparecerá aquí.",
    past: "Las clases que ya hayan terminado aparecerán aquí.",
    mine: "Pulsa «Apuntarme» en una clase próxima para guardarla aquí.",
  },
  emptyDetail: "Elige una clase de la lista para ver los detalles.",
  proOnlyTitle: "Las clases en directo son del plan Pro",
  proOnlyText: "Con Pro asistes a clases en directo con la profesora en grupos pequeños. Pregúntanos por WhatsApp.",
  proWhatsapp: "Hola, quiero saber más sobre el plan Pro.",
};

const AR: LiveCopy = {
  eyebrow: "الإسبانية مع سارة",
  title: "الحصص المباشرة",
  subtitle: "حصص مباشرة مع سارة وتسجيلاتها.",
  tabs: { upcoming: "القادمة", past: "المسجّلة", mine: "حصصي" },
  tabsLabel: "تصفية الحصص",
  today: "اليوم",
  tomorrow: "غداً",
  ended: "انتهت",
  minutes: "دقيقة",
  nowPill: "الآن",
  signUp: "سجّليني",
  signedUp: "مسجّلة",
  nextClass: "الحصة القادمة",
  selectedClass: "الحصة",
  liveNow: "مباشر الآن",
  liveClass: "حصة مباشرة",
  days: "أيام",
  hours: "ساعات",
  mins: "دقائق",
  linkOpens: "يُفتح الرابط قبل الحصة بـ 10 دقائق",
  teacher: "الأستاذة",
  levelGroup: "المستوى {level} · كل المستوى",
  myGroup: "المستوى {level} · مجموعتكِ",
  seats: "مجموعة حتى {n} طالبة",
  description: "حصة مباشرة عبر مكالمة فيديو. ادخلي من هنا عندما يُفتح الرابط وأحضري أسئلتكِ.",
  descriptionPast: "انتهت هذه الحصة.",
  join: "ادخلي الآن",
  noLink: "الرابط غير متوفر بعد",
  opensSoon: "الرابط لم يُفتح بعد",
  noRecording: "لا يوجد تسجيل لهذه الحصة",
  addCalendar: "إلى التقويم",
  signedUpNote: "مسجّلة على هذا الجهاز",
  cancel: "إلغاء",
  tipLabel: "نصيحة سارة",
  tip: "حضّري سؤالين قبل الحصة: ستتكلمين أكثر.",
  empty: {
    upcoming: "لا توجد حصص مبرمجة",
    past: "لا توجد حصص مسجّلة بعد",
    mine: "لم تسجّلي في أي حصة بعد",
  },
  emptyHint: {
    upcoming: "عندما تبرمج سارة حصة لمستواكِ ستظهر هنا.",
    past: "الحصص التي انتهت ستظهر هنا.",
    mine: "اضغطي «سجّليني» في حصة قادمة لتحفظيها هنا.",
  },
  emptyDetail: "اختاري حصة من القائمة لرؤية التفاصيل.",
  proOnlyTitle: "الحصص المباشرة متاحة في خطة برو",
  proOnlyText: "مع برو تحضرين حصصاً مباشرة مع الأستاذة في مجموعات صغيرة. اسألينا عبر واتساب.",
  proWhatsapp: "مرحباً، أريد معرفة المزيد عن خطة برو.",
};

export const LIVE_COPY: Record<Locale, LiveCopy> = { es: ES, ar: AR };
