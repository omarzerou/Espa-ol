import type { Locale } from "@/i18n/config";

// Texts of the teacher panel.
const AR = {
  area: "الأستاذة",
  nav: { students: "طالباتي", live: "المباشر" },
  students: {
    title: "طالباتي",
    empty: "لم تُعيَّن لكِ طالبات بعد. المشرفة تعيّنهن من لوحة الإدارة.",
    lessons: "دروس مكتملة",
    level: "المستوى",
  },
  live: {
    title: "حصصي المباشرة",
    create: "حصة جديدة",
    name: "عنوان الحصة",
    level: "المستوى",
    startsAt: "التاريخ والساعة",
    duration: "المدة (دقيقة)",
    seats: "عدد المقاعد",
    meetUrl: "رابط Google Meet",
    meetHint: "أنشئي الرابط في meet.google.com وألصقيه هنا.",
    save: "حفظ الحصة",
    delete: "حذف",
    upcoming: "القادمة",
    past: "السابقة",
    empty: "لا توجد حصص بعد.",
    saved: "تم الحفظ.",
    error: "تعذّر الحفظ. راجعي البيانات.",
    open: "فتح",
  },
};

export type TeacherCopy = typeof AR;

const ES: TeacherCopy = {
  area: "Profesora",
  nav: { students: "Alumnas", live: "Directos" },
  students: {
    title: "Mis alumnas",
    empty: "Aún no tienes alumnas asignadas. La superadmin las asigna desde el panel de admin.",
    lessons: "lecciones hechas",
    level: "Nivel",
  },
  live: {
    title: "Mis clases en directo",
    create: "Nueva clase",
    name: "Título de la clase",
    level: "Nivel",
    startsAt: "Fecha y hora",
    duration: "Duración (min)",
    seats: "Plazas",
    meetUrl: "Enlace de Google Meet",
    meetHint: "Crea el enlace en meet.google.com y pégalo aquí.",
    save: "Guardar clase",
    delete: "Borrar",
    upcoming: "Próximas",
    past: "Pasadas",
    empty: "Aún no hay clases.",
    saved: "Guardado.",
    error: "No se pudo guardar. Revisa los datos.",
    open: "Abrir",
  },
};

export const TEACHER_COPY: Record<Locale, TeacherCopy> = { ar: AR, es: ES };
