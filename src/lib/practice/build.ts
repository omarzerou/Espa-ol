import type { Exercise, VocabItem } from "@/lib/content/types";

// Builds the questions of each practice game from a lesson's vocabulary and exercises.
// Pure and deterministic for a given seed, so the server and the browser agree.

export const GAMES = ["flashcards", "match", "listen", "choose", "order", "fill"] as const;
export type Game = (typeof GAMES)[number];

export const MIN_WORDS = 4;
const MATCH_BOARD = 5;
const MAX_PICK = 10;
const OPTIONS = 4;

export type Question =
  | { kind: "flash"; word: VocabItem }
  | { kind: "match"; pairs: VocabItem[] }
  | {
      kind: "pick";
      /** What is asked: a word, a sentence with ___ or a free question. */
      prompt: string;
      promptLang: "es" | "ar";
      /** Read the Spanish prompt aloud and hide it (listening). */
      listen?: boolean;
      /** The prompt contains a ___ gap. */
      gap?: boolean;
      answer: string;
      options: string[];
      optionsLang: "es" | "ar";
      /** Vocabulary word behind the question, to review it if missed. */
      word?: VocabItem;
    }
  | { kind: "order"; es: string; ar: string; tiles: string[] };

/** Small seeded random generator (mulberry32). */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashSeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

export function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function uniqueWords(vocab: readonly VocabItem[]): VocabItem[] {
  const seen = new Set<string>();
  return vocab.filter((w) => {
    const key = w.es.trim().toLowerCase();
    if (!key || !w.ar.trim() || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** A multiple-choice question about one word, with distractors from the same list. */
export function wordQuestion(word: VocabItem, pool: readonly VocabItem[], direction: "es-ar" | "ar-es", random: () => number, listen = false): Question {
  const side = direction === "es-ar" ? "ar" : "es";
  const others = shuffle(pool.filter((w) => w[side] !== word[side]), random).slice(0, OPTIONS - 1).map((w) => w[side]);
  return {
    kind: "pick",
    prompt: direction === "es-ar" ? word.es : word.ar,
    promptLang: direction === "es-ar" ? "es" : "ar",
    listen,
    answer: word[side],
    options: shuffle([word[side], ...others], random),
    optionsLang: side,
    word,
  };
}

export function orderQuestion(es: string, ar: string, random: () => number): Question {
  const words = es.split(/\s+/).filter(Boolean);
  let tiles = shuffle(words, random);
  // Never start already solved.
  if (words.length > 1 && tiles.join(" ") === words.join(" ")) tiles = [...tiles.slice(1), tiles[0]];
  return { kind: "order", es, ar, tiles };
}

function exerciseQuestion(ex: Exercise, random: () => number): Question | null {
  if (ex.type === "order") return ex.es.trim() ? orderQuestion(ex.es, ex.ar, random) : null;
  const options = shuffle([...new Set([ex.answer, ...ex.options])].filter(Boolean), random);
  if (options.length < 2) return null;
  const prompt = ex.type === "fill" ? ex.text : ex.prompt;
  const promptLang = /[\u0600-\u06ff]/.test(prompt) ? "ar" : "es";
  const optionsLang = options.every((o) => /[\u0600-\u06ff]/.test(o)) ? "ar" : "es";
  return { kind: "pick", prompt, promptLang, gap: ex.type === "fill", answer: ex.answer, options, optionsLang };
}

/** Which games a lesson can offer (listening also needs speech in the browser). */
export function availableGames(vocab: readonly VocabItem[], exercises: readonly Exercise[]): Game[] {
  const words = uniqueWords(vocab).length;
  return GAMES.filter((g) => {
    if (g === "order") return exercises.some((e) => e.type === "order");
    if (g === "fill") return exercises.some((e) => e.type === "fill");
    if (g === "choose") return words >= MIN_WORDS || exercises.some((e) => e.type === "choose");
    return words >= MIN_WORDS;
  });
}

export function buildGame(game: Game, vocab: readonly VocabItem[], exercises: readonly Exercise[], seed: number): Question[] {
  const random = rng(seed);
  const words = shuffle(uniqueWords(vocab), random);
  switch (game) {
    case "flashcards":
      return words.map((word) => ({ kind: "flash", word }));
    case "match": {
      const boards: Question[] = [];
      for (let i = 0; i < words.length && boards.length < 2; i += MATCH_BOARD) {
        const pairs = words.slice(i, i + MATCH_BOARD);
        if (pairs.length >= 3) boards.push({ kind: "match", pairs });
      }
      return boards;
    }
    case "listen":
      return words.slice(0, 8).map((w) => wordQuestion(w, words, "es-ar", random, true));
    case "choose": {
      const fromWords = words.length >= MIN_WORDS ? words.slice(0, 8).map((w, i) => wordQuestion(w, words, i % 2 ? "ar-es" : "es-ar", random)) : [];
      const fromExercises = exercises.filter((e) => e.type === "choose").map((e) => exerciseQuestion(e, random));
      return shuffle([...fromWords, ...fromExercises.filter((q): q is Question => q !== null)], random).slice(0, MAX_PICK);
    }
    case "order":
    case "fill":
      return shuffle(exercises.filter((e) => e.type === game), random)
        .map((e) => exerciseQuestion(e, random))
        .filter((q): q is Question => q !== null);
  }
}

/** Points a question is worth (a match board counts one per pair). */
export function questionWeight(q: Question): number {
  return q.kind === "match" ? q.pairs.length : 1;
}

/** The 5-question daily challenge: words, one listening, one sentence when there is one. */
export function buildChallenge(vocab: readonly VocabItem[], exercises: readonly Exercise[], seed: number): Question[] {
  const random = rng(seed);
  const words = shuffle(uniqueWords(vocab), random);
  if (words.length < MIN_WORDS) return [];
  const orders = shuffle(exercises.filter((e) => e.type === "order"), random);
  const qs: Question[] = [
    wordQuestion(words[0], words, "es-ar", random),
    wordQuestion(words[1], words, "ar-es", random),
    wordQuestion(words[2], words, "es-ar", random, true),
    wordQuestion(words[3], words, "ar-es", random),
  ];
  const sentence = orders[0];
  qs.push(sentence && sentence.type === "order" ? orderQuestion(sentence.es, sentence.ar, random) : wordQuestion(words[4 % words.length], words, "es-ar", random));
  return qs;
}
