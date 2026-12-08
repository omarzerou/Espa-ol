// Copy for the FAQ and the closing call-to-action variations. Arabic speaks to women (feminine forms).
import type { StickerName } from "@/components/heroes/sticker-type/stickers";
import type { Locale } from "@/i18n/config";

export interface FaqItem {
  q: string;
  a: string;
  sticker: StickerName;
}

export interface FaqCopy {
  eyebrow: string;
  title: string;
  lead: string;
  more: string;
  ask: string;
  message: string;
  notConfigured: string;
  sara: string;
  items: readonly FaqItem[];
}

export interface CtaCopy {
  eyebrow: string;
  title: string;
  lead: string;
  register: string;
  whatsapp: string;
  /** Short WhatsApp label for the ticket stub, where it must fit on one line. */
  whatsappShort: string;
  message: string;
  notConfigured: string;
  /** Small reassurance line under the buttons. */
  note: string;
  ticket: { from: string; to: string; level: string; passenger: string; when: string; labels: { from: string; to: string; level: string; passenger: string; when: string } };
}

export const FAQ_COPY = {
  ar: {
    eyebrow: "أسئلة شائعة",
    title: "لديكِ سؤال؟",
    lead: "هنا أجوبة الأسئلة الأكثر تكراراً.",
    more: "سؤالكِ ليس هنا؟",
    ask: "اسألينا على واتساب",
    message: "مرحباً، لديّ سؤال",
    notConfigured: "رقم واتساب غير مُعدّ بعد",
    sara: "سارة",
    items: [
      { q: "هل أحتاج إلى مستوى سابق في الإسبانية؟", a: "لا. نبدأ معكِ من الصفر في المستوى A1، وإن كان لديكِ أساس نحدّد مستواكِ معاً عبر واتساب.", sticker: "sparkles" },
      { q: "هل الشرح باللغة العربية؟", a: "نعم، كل الدروس مشروحة بالعربية بطريقة بسيطة وواضحة.", sticker: "speech-balloon" },
      { q: "كيف تتم الدراسة؟", a: "تشاهدين دروساً مصوّرة على المنصة تُفتح لكِ بالترتيب. ومع اشتراك برو تحضرين أيضاً حصصاً جماعية مباشرة مع الأستاذة.", sticker: "open-book" },
      { q: "كم سعر الاشتراك وكيف أدفع؟", a: "الاشتراك شهري. يتم الدفع عبر واتساب بالبطاقة البنكية أو التحويل أو PayPal.", sticker: "ticket" },
      { q: "ماذا لو فاتتني الحصة المباشرة؟", a: "تلتحقين بالحصة التالية، ويمكنكِ دائماً مراجعة الدروس المصوّرة على المنصة.", sticker: "books" },
      { q: "هل أحصل على شهادة؟", a: "نعم، تحصلين على شهادة إتمام من المنصة عند إكمال كل مستوى. وهي ليست شهادة DELE الرسمية.", sticker: "graduation-cap" },
    ],
  },
  es: {
    eyebrow: "PREGUNTAS FRECUENTES",
    title: "¿Tienes alguna pregunta?",
    lead: "Aquí están las respuestas a las preguntas más frecuentes.",
    more: "¿No está tu pregunta?",
    ask: "Pregúntanos por WhatsApp",
    message: "Hola, tengo una pregunta",
    notConfigured: "WhatsApp aún no configurado",
    sara: "Sara",
    items: [
      { q: "¿Necesito saber algo de español antes?", a: "No. Empezamos desde cero en el nivel A1, y si ya tienes base vemos tu nivel juntas por WhatsApp.", sticker: "sparkles" },
      { q: "¿Las explicaciones son en árabe?", a: "Sí, todas las lecciones se explican en árabe de forma sencilla y clara.", sticker: "speech-balloon" },
      { q: "¿Cómo se estudia?", a: "Ves vídeos en la plataforma que se van desbloqueando en orden. Con el plan Pro, además, asistes a clases en grupo en directo con la profesora.", sticker: "open-book" },
      { q: "¿Cuánto cuesta y cómo pago?", a: "Es una suscripción mensual. Se paga por WhatsApp con tarjeta, transferencia o PayPal.", sticker: "ticket" },
      { q: "¿Y si me pierdo una clase en directo?", a: "Te unes a la siguiente, y siempre puedes repasar los vídeos de la plataforma.", sticker: "books" },
      { q: "¿Recibo un certificado?", a: "Sí, recibes un certificado de la plataforma al completar cada nivel. No es el certificado oficial DELE.", sticker: "graduation-cap" },
    ],
  },
} satisfies Record<Locale, FaqCopy>;

export const CTA_COPY = {
  ar: {
    eyebrow: "¡VAMOS!",
    title: "ابدئي رحلتكِ مع الإسبانية اليوم",
    lead: "سجّلي الآن أو راسلينا على واتساب، وسنساعدكِ على اختيار المستوى المناسب لكِ.",
    register: "سجّلي الآن",
    whatsapp: "راسلينا على واتساب",
    whatsappShort: "واتساب",
    message: "مرحباً، أريد أن أبدأ تعلّم الإسبانية",
    notConfigured: "رقم واتساب غير مُعدّ بعد",
    note: "شرح بالعربية · من A1 إلى C2",
    ticket: {
      from: "العربية",
      to: "Español",
      level: "A1",
      passenger: "أنتِ",
      when: "اليوم",
      labels: { from: "من", to: "إلى", level: "المستوى", passenger: "المسافرة", when: "الموعد" },
    },
  },
  es: {
    eyebrow: "¡VAMOS!",
    title: "Empieza hoy tu camino con el español",
    lead: "Regístrate o escríbenos por WhatsApp y te ayudamos a elegir tu nivel.",
    register: "Regístrate",
    whatsapp: "Escríbenos por WhatsApp",
    whatsappShort: "WhatsApp",
    message: "Hola, quiero empezar a aprender español",
    notConfigured: "WhatsApp aún no configurado",
    note: "Explicado en árabe · de A1 a C2",
    ticket: {
      from: "Árabe",
      to: "Español",
      level: "A1",
      passenger: "Tú",
      when: "Hoy",
      labels: { from: "DE", to: "A", level: "NIVEL", passenger: "PASAJERA", when: "SALIDA" },
    },
  },
} satisfies Record<Locale, CtaCopy>;
