// Niveles del MCER. De momento solo A1 y A2 tienen vídeos.
export const LEVELS = [
  { code: "A1", available: true },
  { code: "A2", available: true },
  { code: "B1", available: false },
  { code: "B2", available: false },
  { code: "C1", available: false },
  { code: "C2", available: false },
] as const;

export type LevelCode = (typeof LEVELS)[number]["code"];
