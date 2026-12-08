import type { Locale } from "@/i18n/config";

// Texts of the student's access screen (what they see depending on their plan).
const AR = {
  area: "فصلي",
  hello: "أهلاً",
  planNames: { basic: "الأساسية", pro: "برو" },
  none: {
    title: "حسابكِ جاهز",
    text: "لتفعيل خطتكِ (الأساسية أو برو) تواصلي معنا عبر واتساب. نجيبكِ عن الأسعار وطريقة الدفع.",
  },
  expired: {
    title: "انتهت خطتكِ",
    text: "تقدّمكِ محفوظ. جدّدي الاشتراك عبر واتساب لتكملي من حيث توقفتِ.",
  },
  active: {
    title: "خطتكِ مفعّلة",
    until: "صالحة حتى",
    soon: "تنتهي خطتكِ خلال {days} أيام. جدّديها عبر واتساب حتى لا يتوقف وصولكِ.",
    soonOne: "تنتهي خطتكِ خلال يوم واحد. جدّديها عبر واتساب حتى لا يتوقف وصولكِ.",
    soonTwo: "تنتهي خطتكِ خلال يومين. جدّديها عبر واتساب حتى لا يتوقف وصولكِ.",
    soonMany: "تنتهي خطتكِ خلال {days} يوماً. جدّديها عبر واتساب حتى لا يتوقف وصولكِ.",
    lessonsSoon: "دروسكِ ستظهر هنا قريباً.",
  },
  teacher: {
    area: "الأستاذة",
    title: "لوحة الأستاذة",
    text: "لوحة الأستاذة قيد التحضير.",
  },
  whatsappCta: "تواصلي عبر واتساب",
  whatsappActivate: "مرحباً، أنشأت حساباً وأريد تفعيل خطتي.",
  whatsappRenew: "مرحباً، أريد تجديد خطتي.",
  whatsappNotConfigured: "رقم واتساب غير متوفر بعد",
  navHome: "الرئيسية",
};

export type AccessCopy = typeof AR;

const ES: AccessCopy = {
  area: "Mi aula",
  hello: "Hola",
  planNames: { basic: "Básico", pro: "Pro" },
  none: {
    title: "Tu cuenta está lista",
    text: "Para activar tu plan (Básico o Pro) escríbenos por WhatsApp. Te contamos precios y forma de pago.",
  },
  expired: {
    title: "Tu plan ha caducado",
    text: "Tu progreso está guardado. Renueva por WhatsApp para seguir donde lo dejaste.",
  },
  active: {
    title: "Tu plan está activo",
    until: "Válido hasta el",
    soon: "Tu plan termina en {days} días. Renuévalo por WhatsApp para no perder el acceso.",
    soonOne: "Tu plan termina en 1 día. Renuévalo por WhatsApp para no perder el acceso.",
    soonTwo: "Tu plan termina en 2 días. Renuévalo por WhatsApp para no perder el acceso.",
    soonMany: "Tu plan termina en {days} días. Renuévalo por WhatsApp para no perder el acceso.",
    lessonsSoon: "Tus lecciones aparecerán aquí muy pronto.",
  },
  teacher: {
    area: "Profesora",
    title: "Panel de la profesora",
    text: "El panel de la profesora está en preparación.",
  },
  whatsappCta: "Escríbenos por WhatsApp",
  whatsappActivate: "Hola, me he registrado y quiero activar mi plan.",
  whatsappRenew: "Hola, quiero renovar mi plan.",
  whatsappNotConfigured: "Número de WhatsApp aún no disponible",
  navHome: "Inicio",
};

export const ACCESS_COPY: Record<Locale, AccessCopy> = { ar: AR, es: ES };
