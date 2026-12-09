import type { Locale } from "@/i18n/config";
import type { PluralForms } from "@/i18n/plural";

// Texts of the "Racha y progreso" screen. Counted words go through plural() ({n} is the number);
// {next}, {done}, {total}, {name}, {day}, {month}, {xp} are filled in by the page.

const ES = {
  kicker: "ESPAÑOL CON SARA",
  title: "Racha y progreso",
  subtitle: "Tu fuego y tus metas de la semana.",
  periods: { week: "Semana", month: "Mes", all: "Todo" },
  periodsLabel: "Periodo",
  daysInARow: { one: "{n} día seguido", other: "{n} días seguidos" } as PluralForms,
  days: { one: "{n} día", other: "{n} días" } as PluralForms,
  hero: {
    onKicker: "TU RACHA ESTÁ ENCENDIDA",
    offKicker: "TU FUEGO TE ESPERA",
    studyToReach: "estudia hoy para llegar a {next}",
    doneToday: "hoy ya has estudiado, ¡sigue así!",
    record: "récord: {record}",
    zeroTitle: "Empieza tu racha hoy",
    zeroLine: "Una lección o un reto basta para encender el fuego.",
    cta: "Estudiar ahora",
  },
  stats: {
    streak: "Días de racha",
    weekGoal: "Meta semanal",
    monthDays: "Días este mes",
    allDays: "Días estudiados",
    xp: { week: "XP esta semana", month: "XP este mes", all: "XP en total" },
  },
  goalsTitle: "Metas de la semana",
  goals: {
    days: { one: "Estudia {n} día", other: "Estudia {n} días" } as PluralForms,
    xp: { other: "Gana {n} XP" } as PluralForms,
    unit: "Termina «{name}»",
    level: "Termina el nivel {name}",
    review: "Repasa tus palabras",
    challenge: { one: "Haz {n} reto del día", other: "Haz {n} retos del día" } as PluralForms,
    of: "{done} de {total}",
    unitSub: "{done} de {total} lecciones",
    reviewSub: "{done} de {total} al día",
    done: "¡Conseguido!",
  },
  week: {
    title: "Tu semana",
    badge: "{done} de {total} días",
    today: "hoy",
    days: ["L", "M", "X", "J", "V", "S", "D"],
    dayNames: ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"],
    studyToday: "Estudia hoy y el {day} se enciende 🔥",
    litToday: "Hoy ya está encendido 🔥",
    goalReached: "¡Meta de la semana cumplida! 🔥",
    studied: "estudiado",
    notStudied: "sin estudiar",
    upcoming: "por llegar",
  },
  month: { less: "menos", more: "más", label: "Actividad de {month}" },
  tip: {
    kicker: "CONSEJO DE SARA",
    text: "Diez minutos cada día valen más que una hora el domingo. Si hoy vas justa, un reto rápido mantiene vivo el fuego.",
  },
};

export type StreakCopy = typeof ES;

const AR: StreakCopy = {
  kicker: "الإسبانية مع سارة",
  title: "السلسلة والتقدم",
  subtitle: "نارُكِ وأهداف أسبوعك.",
  periods: { week: "الأسبوع", month: "الشهر", all: "الكل" },
  periodsLabel: "الفترة",
  daysInARow: {
    zero: "{n} يوم متتالٍ",
    one: "يوم واحد متتالٍ",
    two: "يومان متتاليان",
    few: "{n} أيام متتالية",
    many: "{n} يومًا متتاليًا",
    other: "{n} يوم متتالٍ",
  },
  days: { zero: "{n} يوم", one: "يوم واحد", two: "يومان", few: "{n} أيام", many: "{n} يومًا", other: "{n} يوم" },
  hero: {
    onKicker: "سلسلتكِ مشتعلة",
    offKicker: "نارُكِ في انتظارك",
    studyToReach: "ادرسي اليوم لتصلي إلى {next}",
    doneToday: "لقد درستِ اليوم، استمري!",
    record: "الرقم القياسي: {record}",
    zeroTitle: "ابدئي سلسلتكِ اليوم",
    zeroLine: "درس واحد أو تحدٍّ واحد يكفي لإشعال النار.",
    cta: "ادرسي الآن",
  },
  stats: {
    streak: "أيام السلسلة",
    weekGoal: "هدف الأسبوع",
    monthDays: "أيام هذا الشهر",
    allDays: "أيام الدراسة",
    xp: { week: "XP هذا الأسبوع", month: "XP هذا الشهر", all: "مجموع XP" },
  },
  goalsTitle: "أهداف الأسبوع",
  goals: {
    days: { one: "ادرسي يومًا واحدًا", two: "ادرسي يومين", few: "ادرسي {n} أيام", many: "ادرسي {n} يومًا", other: "ادرسي {n} يوم" },
    xp: { other: "اربحي {n} XP" },
    unit: "أنهي «{name}»",
    level: "أنهي المستوى {name}",
    review: "راجعي كلماتك",
    challenge: { one: "أنجزي تحديًا يوميًا واحدًا", two: "أنجزي تحديين يوميين", few: "أنجزي {n} تحديات يومية", many: "أنجزي {n} تحديًا يوميًا", other: "أنجزي {n} تحدٍّ يومي" },
    of: "{done} من {total}",
    unitSub: "{done} من {total} دروس",
    reviewSub: "{done} من {total} مُراجَعة",
    done: "تمّ!",
  },
  week: {
    title: "أسبوعك",
    badge: "{done} من {total} أيام",
    today: "اليوم",
    days: ["ن", "ث", "ر", "خ", "ج", "س", "ح"],
    dayNames: ["الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت", "الأحد"],
    studyToday: "ادرسي اليوم ويشتعل يوم {day} 🔥",
    litToday: "اليوم مشتعل بالفعل 🔥",
    goalReached: "حقّقتِ هدف الأسبوع! 🔥",
    studied: "درستِ",
    notStudied: "بدون دراسة",
    upcoming: "قادم",
  },
  month: { less: "أقل", more: "أكثر", label: "نشاط {month}" },
  tip: {
    kicker: "نصيحة سارة",
    text: "عشر دقائق كل يوم أفضل من ساعة يوم الأحد. إن كان يومك مزدحمًا، فتحدٍّ سريع يُبقي النار مشتعلة.",
  },
};

export const STREAK_COPY: Record<Locale, StreakCopy> = { es: ES, ar: AR };
