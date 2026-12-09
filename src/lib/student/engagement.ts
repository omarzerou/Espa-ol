import "server-only";
import { createClient } from "@/lib/supabase/server";

// Streak, weekly goal and achievements. Activity days are written by the record_activity()
// database function (bounded XP, active plan only); achievements are awarded there too.

export const WEEKLY_GOAL_DAYS = 5;
export const XP_LESSON_DONE = 20;
const SCHOOL_TZ = "Europe/Madrid";

export const ACHIEVEMENTS = [
  { code: "first_lesson", sticker: "sparkles", icon: "sparkle" },
  { code: "five_lessons", sticker: "books", icon: "book" },
  { code: "ten_lessons", sticker: "graduation-cap", icon: "teacher" },
  { code: "level_done", sticker: "ribbon", icon: "medal" },
  { code: "streak_3", sticker: "fire", icon: "bolt" },
  { code: "streak_7", sticker: "sun", icon: "calendar" },
  { code: "streak_30", sticker: "castle", icon: "trophy" },
  { code: "xp_100", sticker: "star", icon: "target" },
  { code: "xp_500", sticker: "glowing-star", icon: "sparkle" },
  { code: "xp_1000", sticker: "bouquet", icon: "trophy" },
] as const;
export type AchievementCode = (typeof ACHIEVEMENTS)[number]["code"];

export interface Engagement {
  streak: number;
  totalXp: number;
  todayXp: number;
  activeToday: boolean;
  /** Monday..Sunday of the current school week: was the student active that day? */
  week: boolean[];
  activeThisWeek: number;
  earned: Set<AchievementCode>;
  /** Last school day with activity (YYYY-MM-DD), null if never. */
  lastActiveDay: string | null;
}

/** YYYY-MM-DD in the school's time zone. */
export function schoolDay(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: SCHOOL_TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

function weekDays(now: Date): string[] {
  const today = new Date(`${schoolDay(now)}T12:00:00Z`);
  const mondayOffset = (today.getUTCDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setUTCDate(today.getUTCDate() - mondayOffset + i);
    return d.toISOString().slice(0, 10);
  });
}

export async function getEngagement(studentId: string, now: Date): Promise<Engagement> {
  const supabase = await createClient();
  const [activity, achievements, streak] = await Promise.all([
    supabase.from("student_activity").select("day, xp").eq("student_id", studentId).order("day", { ascending: false }).limit(400),
    supabase.from("student_achievements").select("code").eq("student_id", studentId),
    supabase.rpc("current_streak", { student: studentId }),
  ]);
  const rows = (activity.data ?? []) as { day: string; xp: number }[];
  const days = new Set(rows.map((r) => r.day));
  const week = weekDays(now).map((d) => days.has(d));
  const today = schoolDay(now);
  return {
    streak: typeof streak.data === "number" ? streak.data : 0,
    totalXp: rows.reduce((sum, r) => sum + r.xp, 0),
    todayXp: rows.find((r) => r.day === today)?.xp ?? 0,
    activeToday: days.has(today),
    week,
    activeThisWeek: week.filter(Boolean).length,
    earned: new Set((achievements.data ?? []).map((a) => a.code as AchievementCode)),
    lastActiveDay: rows[0]?.day ?? null,
  };
}

/** Marks today as active and adds XP (the database caps it). Returns the streak. */
export async function recordActivity(xp: number): Promise<number> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("record_activity", { gained: xp });
  if (error) console.error("record_activity failed:", error.code);
  return typeof data === "number" ? data : 0;
}
