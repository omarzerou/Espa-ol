import type { Locale } from "@/i18n/config";

// Texts of the lesson page (video, tabs, contents, finish card). The older lesson texts stay in
// student-copy; these are only the new ones the redesigned page needs.

const ES = {
  backToLessons: "Volver a las lecciones",
  position: "Nivel {level} · Lección {n} de {total}",
  xpOnFinish: "+{xp} XP al terminar",
  doneChip: "Lección hecha",
  withTeacher: "con Sara",
  player: {
    play: "Reproducir",
    pause: "Pausa",
    back10: "Retroceder 10 segundos",
    forward10: "Avanzar 10 segundos",
    mute: "Silenciar",
    unmute: "Activar sonido",
    volume: "Volumen",
    seek: "Posición del vídeo",
    speed: "Velocidad",
    subtitles: "Subtítulos",
    fullscreen: "Pantalla completa",
    exitFullscreen: "Salir de pantalla completa",
    error: "No se ha podido cargar el vídeo. Recarga la página para intentarlo otra vez.",
  },
  tabs: { vocab: "Vocabulario", summary: "Resumen", practice: "Ejercicios", notes: "Mis notas" },
  contents: "Contenido de la lección",
  contentsProgress: "{done} de {total}",
  finishTitle: "Al terminar: ejercicio",
  finishGames: "{n} juegos para practicar",
  finishNoGames: "Repasa el vocabulario y marca la lección",
  nextLesson: "Siguiente lección",
  lastLesson: "Volver a las lecciones",
  downloadPdf: "Descargar resumen en PDF",
};

export type LessonVideoCopy = typeof ES;

const AR: LessonVideoCopy = {
  backToLessons: "العودة إلى الدروس",
  position: "المستوى {level} · الدرس {n} من {total}",
  xpOnFinish: "+{xp} نقطة عند الإنهاء",
  doneChip: "درس مكتمل",
  withTeacher: "مع سارة",
  player: {
    play: "تشغيل",
    pause: "إيقاف مؤقت",
    back10: "الرجوع 10 ثوانٍ",
    forward10: "التقدّم 10 ثوانٍ",
    mute: "كتم الصوت",
    unmute: "تشغيل الصوت",
    volume: "مستوى الصوت",
    seek: "موضع الفيديو",
    speed: "السرعة",
    subtitles: "الترجمة",
    fullscreen: "ملء الشاشة",
    exitFullscreen: "الخروج من ملء الشاشة",
    error: "تعذّر تحميل الفيديو. أعيدي تحميل الصفحة للمحاولة مرة أخرى.",
  },
  tabs: { vocab: "المفردات", summary: "الملخّص", practice: "التمارين", notes: "ملاحظاتي" },
  contents: "محتوى الدرس",
  contentsProgress: "{done} من {total}",
  finishTitle: "بعد الانتهاء: تمرين",
  finishGames: "{n} ألعاب للتدرّب",
  finishNoGames: "راجعي المفردات وعلّمي الدرس كمكتمل",
  nextLesson: "الدرس التالي",
  lastLesson: "العودة إلى الدروس",
  downloadPdf: "تحميل الملخّص PDF",
};

export const LESSON_VIDEO_COPY: Record<Locale, LessonVideoCopy> = { es: ES, ar: AR };
