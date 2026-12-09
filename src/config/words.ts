// "Word of the day" on the student dashboard: everyday A1 words with their Arabic meaning.
export interface DailyWord {
  es: string;
  ar: string;
  /** Short example sentence in Spanish. */
  example: string;
  /** The example in Arabic. */
  exampleAr: string;
  sticker: string;
}

export const DAILY_WORDS: readonly DailyWord[] = [
  { es: "la flor", ar: "الزهرة", example: "Me gusta esta flor.", exampleAr: "تعجبني هذه الزهرة.", sticker: "tulip" },
  { es: "el café", ar: "القهوة", example: "Un café con leche, por favor.", exampleAr: "قهوة بالحليب، من فضلك.", sticker: "hot-beverage" },
  { es: "el sol", ar: "الشمس", example: "Hoy hace sol.", exampleAr: "الجو مشمس اليوم.", sticker: "sun" },
  { es: "el libro", ar: "الكتاب", example: "Leo un libro en español.", exampleAr: "أقرأ كتاباً بالإسبانية.", sticker: "open-book" },
  { es: "el limón", ar: "الليمون", example: "El limón es amarillo.", exampleAr: "الليمون أصفر.", sticker: "lemon" },
  { es: "el té", ar: "الشاي", example: "¿Quieres un té?", exampleAr: "هل تريدين شاياً؟", sticker: "teapot" },
  { es: "la carta", ar: "الرسالة", example: "Escribo una carta a mi madre.", exampleAr: "أكتب رسالة إلى أمي.", sticker: "love-letter" },
  { es: "el avión", ar: "الطائرة", example: "El avión sale a las diez.", exampleAr: "تقلع الطائرة في الساعة العاشرة.", sticker: "airplane" },
  { es: "la maleta", ar: "الحقيبة", example: "Mi maleta es roja.", exampleAr: "حقيبتي حمراء.", sticker: "luggage" },
  { es: "el mapa", ar: "الخريطة", example: "Mira el mapa de España.", exampleAr: "انظري إلى خريطة إسبانيا.", sticker: "world-map" },
  { es: "la guitarra", ar: "الغيتار", example: "Ella toca la guitarra.", exampleAr: "هي تعزف على الغيتار.", sticker: "guitar" },
  { es: "el bolso", ar: "حقيبة اليد", example: "El bolso es nuevo.", exampleAr: "حقيبة اليد جديدة.", sticker: "handbag" },
  { es: "el teléfono", ar: "الهاتف", example: "¿Cuál es tu número de teléfono?", exampleAr: "ما رقم هاتفكِ؟", sticker: "mobile-phone" },
  { es: "el calendario", ar: "التقويم", example: "Mira el calendario.", exampleAr: "انظري إلى التقويم.", sticker: "tear-off-calendar" },
  { es: "la naranja", ar: "البرتقالة", example: "Quiero una naranja.", exampleAr: "أريد برتقالة.", sticker: "tangerine" },
  { es: "la aceituna", ar: "الزيتونة", example: "Las aceitunas de Jaén son famosas.", exampleAr: "زيتون خاين مشهور.", sticker: "olive" },
  { es: "el cruasán", ar: "الكرواسون", example: "Desayuno un cruasán.", exampleAr: "أتناول كرواسوناً في الفطور.", sticker: "croissant" },
  { es: "el abanico", ar: "المروحة اليدوية", example: "En verano uso un abanico.", exampleAr: "في الصيف أستعمل مروحة يدوية.", sticker: "folding-hand-fan" },
  { es: "la rosa", ar: "الوردة", example: "La rosa es para ti.", exampleAr: "الوردة لكِ.", sticker: "rose" },
  { es: "las gafas de sol", ar: "النظارات الشمسية", example: "Llevo gafas de sol.", exampleAr: "أرتدي نظارات شمسية.", sticker: "sunglasses" },
  { es: "la cámara", ar: "الكاميرا", example: "Saco una foto con la cámara.", exampleAr: "ألتقط صورة بالكاميرا.", sticker: "camera" },
  { es: "el billete", ar: "التذكرة", example: "Tengo el billete de tren.", exampleAr: "معي تذكرة القطار.", sticker: "ticket" },
  { es: "la paella", ar: "الباييا", example: "Comemos paella los domingos.", exampleAr: "نأكل الباييا أيام الأحد.", sticker: "shallow-pan-of-food" },
  { es: "el castillo", ar: "القلعة", example: "El castillo es muy antiguo.", exampleAr: "القلعة قديمة جداً.", sticker: "castle" },
  { es: "bailar", ar: "يرقص / ترقص", example: "Me encanta bailar.", exampleAr: "أحب الرقص كثيراً.", sticker: "woman-dancing" },
  { es: "escuchar", ar: "يستمع / تستمع", example: "Escucho música en español.", exampleAr: "أستمع إلى موسيقى بالإسبانية.", sticker: "headphone" },
  { es: "escribir", ar: "يكتب / تكتب", example: "Escribo mi nombre.", exampleAr: "أكتب اسمي.", sticker: "fountain-pen" },
  { es: "la estrella", ar: "النجمة", example: "Eres una estrella.", exampleAr: "أنتِ نجمة.", sticker: "star" },
];

/** Same word for everyone on a given day. */
export function wordOfTheDay(day: string): DailyWord {
  const n = Number(day.replaceAll("-", ""));
  let hash = 0;
  for (const ch of String(n)) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return DAILY_WORDS[hash % DAILY_WORDS.length];
}
