// "Word of the day" on the student dashboard: everyday A1 words with their Arabic meaning.
export interface DailyWord {
  es: string;
  ar: string;
  /** Short example sentence in Spanish. */
  example: string;
  sticker: string;
}

export const DAILY_WORDS: readonly DailyWord[] = [
  { es: "la flor", ar: "الزهرة", example: "Me gusta esta flor.", sticker: "tulip" },
  { es: "el café", ar: "القهوة", example: "Un café con leche, por favor.", sticker: "hot-beverage" },
  { es: "el sol", ar: "الشمس", example: "Hoy hace sol.", sticker: "sun" },
  { es: "el libro", ar: "الكتاب", example: "Leo un libro en español.", sticker: "open-book" },
  { es: "el limón", ar: "الليمون", example: "El limón es amarillo.", sticker: "lemon" },
  { es: "el té", ar: "الشاي", example: "¿Quieres un té?", sticker: "teapot" },
  { es: "la carta", ar: "الرسالة", example: "Escribo una carta a mi madre.", sticker: "love-letter" },
  { es: "el avión", ar: "الطائرة", example: "El avión sale a las diez.", sticker: "airplane" },
  { es: "la maleta", ar: "الحقيبة", example: "Mi maleta es roja.", sticker: "luggage" },
  { es: "el mapa", ar: "الخريطة", example: "Mira el mapa de España.", sticker: "world-map" },
  { es: "la guitarra", ar: "الغيتار", example: "Ella toca la guitarra.", sticker: "guitar" },
  { es: "el bolso", ar: "حقيبة اليد", example: "El bolso es nuevo.", sticker: "handbag" },
  { es: "el teléfono", ar: "الهاتف", example: "¿Cuál es tu número de teléfono?", sticker: "mobile-phone" },
  { es: "el calendario", ar: "التقويم", example: "Mira el calendario.", sticker: "tear-off-calendar" },
  { es: "la naranja", ar: "البرتقالة", example: "Quiero una naranja.", sticker: "tangerine" },
  { es: "la aceituna", ar: "الزيتونة", example: "Las aceitunas de Jaén son famosas.", sticker: "olive" },
  { es: "el cruasán", ar: "الكرواسون", example: "Desayuno un cruasán.", sticker: "croissant" },
  { es: "el abanico", ar: "المروحة اليدوية", example: "En verano uso un abanico.", sticker: "folding-hand-fan" },
  { es: "la rosa", ar: "الوردة", example: "La rosa es para ti.", sticker: "rose" },
  { es: "las gafas de sol", ar: "النظارات الشمسية", example: "Llevo gafas de sol.", sticker: "sunglasses" },
  { es: "la cámara", ar: "الكاميرا", example: "Saco una foto con la cámara.", sticker: "camera" },
  { es: "el billete", ar: "التذكرة", example: "Tengo el billete de tren.", sticker: "ticket" },
  { es: "la paella", ar: "الباييا", example: "Comemos paella los domingos.", sticker: "shallow-pan-of-food" },
  { es: "el castillo", ar: "القلعة", example: "El castillo es muy antiguo.", sticker: "castle" },
  { es: "bailar", ar: "يرقص / ترقص", example: "Me encanta bailar.", sticker: "woman-dancing" },
  { es: "escuchar", ar: "يستمع / تستمع", example: "Escucho música en español.", sticker: "headphone" },
  { es: "escribir", ar: "يكتب / تكتب", example: "Escribo mi nombre.", sticker: "fountain-pen" },
  { es: "la estrella", ar: "النجمة", example: "Eres una estrella.", sticker: "star" },
];

/** Same word for everyone on a given day. */
export function wordOfTheDay(day: string): DailyWord {
  const n = Number(day.replaceAll("-", ""));
  let hash = 0;
  for (const ch of String(n)) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return DAILY_WORDS[hash % DAILY_WORDS.length];
}
