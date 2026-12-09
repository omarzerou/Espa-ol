// Pure date maths for the "Racha y progreso" screen. Days are YYYY-MM-DD strings in the school's
// time zone (see schoolDay in engagement.ts), so plain UTC arithmetic on them is safe.

export type StreakPeriod = "week" | "month" | "all";
export const STREAK_PERIODS: readonly StreakPeriod[] = ["week", "month", "all"];

export interface ActivityDay {
  day: string;
  xp: number;
}

export type HeatLevel = 0 | 1 | 2 | 3;

export interface HeatCell {
  day: string;
  /** null for days after today (not lived yet). */
  level: HeatLevel | null;
  xp: number;
}

const DAY_MS = 86_400_000;

function toDate(day: string): Date {
  return new Date(`${day}T12:00:00Z`);
}

export function addDays(day: string, n: number): string {
  return new Date(toDate(day).getTime() + n * DAY_MS).toISOString().slice(0, 10);
}

/** Monday of the week that contains `day`. */
export function mondayOf(day: string): string {
  return addDays(day, -((toDate(day).getUTCDay() + 6) % 7));
}

/** Monday..Sunday of the week that contains `today`. */
export function weekOf(today: string): string[] {
  const monday = mondayOf(today);
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

/** Every day of the month that contains `today`. */
export function monthOf(today: string): string[] {
  const [y, m] = today.split("-").map(Number);
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return Array.from({ length: last }, (_, i) => `${today.slice(0, 7)}-${String(i + 1).padStart(2, "0")}`);
}

/** Longest run of consecutive active days ever. */
export function longestStreak(days: readonly string[]): number {
  const sorted = [...new Set(days)].sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const day of sorted) {
    run = prev !== null && addDays(prev, 1) === day ? run + 1 : 1;
    best = Math.max(best, run);
    prev = day;
  }
  return best;
}

/** First day included in a period (null = since the beginning). */
export function periodStart(period: StreakPeriod, today: string): string | null {
  if (period === "week") return mondayOf(today);
  if (period === "month") return `${today.slice(0, 7)}-01`;
  return null;
}

export interface PeriodStats {
  activeDays: number;
  xp: number;
}

export function periodStats(rows: readonly ActivityDay[], period: StreakPeriod, today: string): PeriodStats {
  const start = periodStart(period, today);
  const inside = rows.filter((r) => (start === null || r.day >= start) && r.day <= today);
  return { activeDays: inside.length, xp: inside.reduce((sum, r) => sum + r.xp, 0) };
}

/** Intensity of a day from its XP: none, a little, a good day, a big day. */
export function heatLevel(xp: number, active: boolean): HeatLevel {
  if (!active) return 0;
  if (xp >= 60) return 3;
  if (xp >= 25) return 2;
  return 1;
}

export function monthHeatmap(rows: readonly ActivityDay[], today: string): HeatCell[] {
  const byDay = new Map(rows.map((r) => [r.day, r.xp]));
  return monthOf(today).map((day) => {
    const xp = byDay.get(day) ?? 0;
    return { day, xp, level: day > today ? null : heatLevel(xp, byDay.has(day)) };
  });
}

/** Blank cells before the 1st so the month grid starts on Monday. */
export function leadingBlanks(firstDay: string): number {
  return (toDate(firstDay).getUTCDay() + 6) % 7;
}

