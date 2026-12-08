// Sticker data for the "Sticker Type" hero. Sizes/offsets of hover clusters are in em of the word's
// font size, so a cluster scales with the word at any viewport width.

export type StickerName =
  | "airplane"
  | "luggage"
  | "world-map"
  | "camera"
  | "hot-beverage"
  | "croissant"
  | "teapot"
  | "shallow-pan-of-food"
  | "olive"
  | "lemon"
  | "tangerine"
  | "sun"
  | "sunglasses"
  | "castle"
  | "guitar"
  | "woman-dancing"
  | "folding-hand-fan"
  | "rose"
  | "books"
  | "graduation-cap"
  | "fountain-pen"
  | "love-letter"
  | "hibiscus"
  | "ticket"
  | "sparkles"
  // Not in the hero; used by the landing-page sections (files exist in /public/stickers).
  | "mobile-phone"
  | "open-book"
  | "glowing-star"
  | "speech-balloon";

export const stickerSrc = (name: StickerName) => `/stickers/${name}.svg`;

export interface ClusterSticker {
  name: StickerName;
  /** Size in em of the word font size. */
  size: number;
  /** Offset of the sticker centre from the cluster centre, in em. */
  x: number;
  y: number;
  rotate: number;
}

export interface WordLetter {
  char: string;
  /** Label chip under the cluster: Spanish word + Arabic translation. */
  es: string;
  ar: string;
  /** First entry is the hero sticker (drawn in front); the rest peek out behind it. */
  cluster: readonly [ClusterSticker, ...ClusterSticker[]];
}

const HERO = 0.86;
const SMALL = 0.36;
const TINY = 0.27;

export const WORD: readonly WordLetter[] = [
  {
    char: "E",
    es: "EL AVIÓN",
    ar: "الطائرة",
    cluster: [
      { name: "airplane", size: HERO, x: 0.02, y: 0, rotate: -6 },
      { name: "luggage", size: SMALL, x: -0.34, y: 0.16, rotate: -12 },
      { name: "world-map", size: TINY, x: 0.34, y: -0.22, rotate: 10 },
    ],
  },
  {
    char: "s",
    es: "EL CAFÉ",
    ar: "القهوة",
    cluster: [
      { name: "hot-beverage", size: HERO, x: 0, y: 0, rotate: 4 },
      { name: "croissant", size: SMALL, x: 0.34, y: 0.18, rotate: 14 },
    ],
  },
  {
    char: "p",
    es: "LA PAELLA",
    ar: "الباييلا",
    cluster: [
      { name: "shallow-pan-of-food", size: HERO, x: 0, y: 0.02, rotate: -4 },
      { name: "olive", size: TINY, x: -0.34, y: -0.18, rotate: -16 },
      { name: "lemon", size: SMALL, x: 0.34, y: 0.16, rotate: 12 },
    ],
  },
  {
    char: "a",
    es: "EL FLAMENCO",
    ar: "الفلامنكو",
    cluster: [
      { name: "woman-dancing", size: HERO, x: 0, y: 0, rotate: 3 },
      { name: "folding-hand-fan", size: SMALL, x: -0.34, y: 0.12, rotate: -18 },
      { name: "rose", size: TINY, x: 0.34, y: -0.2, rotate: 16 },
    ],
  },
  {
    char: "ñ",
    es: "LOS LIBROS",
    ar: "الكتب",
    cluster: [
      { name: "books", size: HERO, x: 0, y: 0.02, rotate: -5 },
      { name: "graduation-cap", size: SMALL, x: 0.34, y: -0.2, rotate: 14 },
      { name: "fountain-pen", size: TINY, x: -0.34, y: 0.16, rotate: -24 },
    ],
  },
  {
    char: "o",
    es: "LA NARANJA",
    ar: "البرتقالة",
    cluster: [
      { name: "tangerine", size: HERO, x: 0, y: 0.02, rotate: 6 },
      { name: "sun", size: SMALL, x: -0.34, y: -0.18, rotate: -10 },
      { name: "sunglasses", size: TINY, x: 0.34, y: 0.2, rotate: 12 },
    ],
  },
  {
    char: "l",
    es: "LA GUITARRA",
    ar: "القيثارة",
    cluster: [
      { name: "guitar", size: HERO, x: 0, y: 0, rotate: -8 },
      { name: "love-letter", size: SMALL, x: 0.34, y: 0.14, rotate: 12 },
      { name: "hibiscus", size: TINY, x: -0.34, y: -0.2, rotate: -14 },
    ],
  },
];

/**
 * «الإسبانية» for the Arabic page. Arabic letters join, so the word is cut only after letters that
 * never connect to the next one (alef): ا | لإ | سبا | نية. Each piece keeps its real shapes.
 */
const AR_PIECES = ["ا", "لإ", "سبا", "نية"] as const;
export const WORD_AR: readonly WordLetter[] = AR_PIECES.map((char, i) => ({
  ...WORD[i],
  char,
}));

/**
 * Loader ring, clockwise from roughly one o'clock. The seven letter heroes are spread through it
 * (in word order) so they can fly to their letters; `letter` is the index of the letter it becomes.
 */
export const RING: readonly { name: StickerName; letter?: number }[] = [
  { name: "airplane", letter: 0 },
  { name: "sparkles" },
  { name: "world-map" },
  { name: "hot-beverage", letter: 1 },
  { name: "croissant" },
  { name: "shallow-pan-of-food", letter: 2 },
  { name: "lemon" },
  { name: "olive" },
  { name: "woman-dancing", letter: 3 },
  { name: "folding-hand-fan" },
  { name: "castle" },
  { name: "books", letter: 4 },
  { name: "camera" },
  { name: "tangerine", letter: 5 },
  { name: "ticket" },
  { name: "guitar", letter: 6 },
];

/** Deterministic tilt per ring slot (no Math.random, so server and client agree). */
export const RING_TILT = [
  -8, 10, -4, 7, -12, 5, -6, 12, -3, 9, -10, 4, -7, 11, -5, 8,
] as const;
