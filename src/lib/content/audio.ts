// Recorded pronunciations: an audio file of a lesson whose name is the word ("adiós.mp3",
// "que tal.m4a") is played for that word instead of the browser's synthetic voice.

/** "¿Qué tal?" and "que tal.mp3" both become "que-tal". */
export function audioKey(text: string): string {
  return text
    .replace(/\.[a-z0-9]{2,4}$/i, "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9ñ]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Word -> signed audio URL. */
export type AudioMap = Record<string, string>;
