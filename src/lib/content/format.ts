import type { Exercise, VocabItem } from "./types";

// The admin edits vocabulary and exercises as plain lines (one item per line, parts split by "|").
// These helpers turn lines into data and back, ignoring empty or broken lines.

const MAX_ITEMS = 200;
const MAX_PART = 300;

function parts(line: string): string[] {
  return line.split("|").map((p) => p.trim().slice(0, MAX_PART));
}

function lines(text: string): string[] {
  return text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).slice(0, MAX_ITEMS);
}

/** "hola | مرحبا | nota opcional" */
export function parseVocab(text: string): VocabItem[] {
  return lines(text).flatMap((line) => {
    const [es, ar, note] = parts(line);
    if (!es || !ar) return [];
    return [note ? { es, ar, note } : { es, ar }];
  });
}

export function vocabToText(items: readonly VocabItem[]): string {
  return items.map((v) => [v.es, v.ar, v.note].filter(Boolean).join(" | ")).join("\n");
}

/** Choose: "pregunta | respuesta correcta | opción | opción" */
export function parseChoose(text: string): Exercise[] {
  return lines(text).flatMap((line) => {
    const [prompt, answer, ...rest] = parts(line);
    const options = rest.filter(Boolean);
    if (!prompt || !answer || options.length === 0) return [];
    return [{ type: "choose" as const, prompt, answer, options }];
  });
}

/** Order: "Me llamo Sara | اسمي سارة" */
export function parseOrder(text: string): Exercise[] {
  return lines(text).flatMap((line) => {
    const [es, ar] = parts(line);
    if (!es || !ar || es.split(/\s+/).length < 2) return [];
    return [{ type: "order" as const, es, ar }];
  });
}

/** Fill: "Yo ___ Sara | soy | eres | es" */
export function parseFill(text: string): Exercise[] {
  return lines(text).flatMap((line) => {
    const [sentence, answer, ...rest] = parts(line);
    if (!sentence || !answer || !sentence.includes("___")) return [];
    return [{ type: "fill" as const, text: sentence, answer, options: rest.filter(Boolean) }];
  });
}

export function exercisesToText(items: readonly Exercise[]): { choose: string; order: string; fill: string } {
  const out = { choose: [] as string[], order: [] as string[], fill: [] as string[] };
  for (const e of items) {
    if (e.type === "choose") out.choose.push([e.prompt, e.answer, ...e.options].join(" | "));
    if (e.type === "order") out.order.push(`${e.es} | ${e.ar}`);
    if (e.type === "fill") out.fill.push([e.text, e.answer, ...e.options].join(" | "));
  }
  return { choose: out.choose.join("\n"), order: out.order.join("\n"), fill: out.fill.join("\n") };
}

export function safeExercises(value: unknown): Exercise[] {
  if (!Array.isArray(value)) return [];
  return value.filter((e): e is Exercise => !!e && typeof e === "object" && ["choose", "order", "fill"].includes((e as Exercise).type));
}

export function safeVocab(value: unknown): VocabItem[] {
  if (!Array.isArray(value)) return [];
  return value.filter((v): v is VocabItem => !!v && typeof v.es === "string" && typeof v.ar === "string");
}
