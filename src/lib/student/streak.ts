import "server-only";
import type { Locale } from "@/i18n/config";
import type { LevelCode } from "@/lib/auth/types";
import { createClient } from "@/lib/supabase/server";
import { getEngagement, schoolDay, WEEKLY_GOAL_DAYS } from "@/lib/student/engagement";
import { lessonTitle, listLessons, nextLesson, type LessonRow } from "@/lib/student/queries";
import {
  longestStreak,
  mondayOf,
  monthHeatmap,
  periodStats,
  weekOf,
  type ActivityDay,
  type HeatCell,
  type PeriodStats,
  type StreakPeriod,
} from "@/lib/student/streak-math";

// Everything the "Racha y progreso" screen shows, read from the student's own rows (RLS).

export const WEEKLY_XP_GOAL = 100;
export const WEEKLY_CHALLENGE_GOAL = 3;

export interface Goal {
  key: "days" | "xp" | "unit" | "review" | "challenge";
  done: number;
  total: number;
  /** Unit name (or level code when lessons have no unit) for the "finish" goal. */
  name?: string;
  scope?: "unit" | "level";
  href: string;
}

export interface StreakData {
  today: string;
  streak: number;
  record: number;
  activeToday: boolean;
  week: { day: string; active: boolean }[];
  activeThisWeek: number;
  weeklyGoal: number;
  stats: PeriodStats;
  heatmap: HeatCell[];
  goals: Goal[];
  nextLessonHref: string;
}

async function readActivity(studentId: string): Promise<ActivityDay[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("student_activity")
    .select("day, xp")
    .eq("student_id", studentId)
    .order("day", { ascending: false })
    .limit(1000);
  if (error) console.error("student_activity read failed:", error.code);
  return (data ?? []) as ActivityDay[];
}

async function countChallenges(studentId: string, since: string): Promise<number> {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("daily_challenges")
    .select("day", { count: "exact", head: true })
    .eq("student_id", studentId)
    .gte("day", since);
  if (error) console.error("daily_challenges read failed:", error.code);
  return count ?? 0;
}

interface ReviewState {
  total: number;
  due: number;
}

async function reviewState(studentId: string, today: string): Promise<ReviewState> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("review_words").select("due_on").eq("student_id", studentId).limit(500);
  if (error) console.error("review_words read failed:", error.code);
  const rows = (data ?? []) as { due_on: string }[];
  return { total: rows.length, due: rows.filter((r) => r.due_on <= today).length };
}

interface UnitGoal {
  name: string;
  scope: "unit" | "level";
  done: number;
  total: number;
}

/** The unit of the next lesson (lessons done / lessons in it); the whole level when lessons have no unit. */
async function unitGoal(lessons: readonly LessonRow[], level: LevelCode, lang: Locale): Promise<UnitGoal | null> {
  const next = nextLesson(lessons);
  if (!next) return null;
  const supabase = await createClient();
  const { data: rows } = await supabase.from("lessons").select("id, unit_id").eq("level", level);
  const unitOf = new Map(((rows ?? []) as { id: string; unit_id: string | null }[]).map((r) => [r.id, r.unit_id]));
  const unitId = unitOf.get(next.id) ?? null;
  if (!unitId) {
    return { name: level, scope: "level", done: lessons.filter((l) => l.done).length, total: lessons.length };
  }
  const inUnit = lessons.filter((l) => unitOf.get(l.id) === unitId);
  const { data: unit } = await supabase.from("units").select("title").eq("id", unitId).maybeSingle<{ title: Partial<Record<Locale, string>> }>();
  const name = unit?.title[lang] || unit?.title.es || lessonTitle(next, lang);
  return { name, scope: "unit", done: inUnit.filter((l) => l.done).length, total: inUnit.length };
}

export async function getStreakData(studentId: string, level: LevelCode, lang: Locale, period: StreakPeriod): Promise<StreakData> {
  const now = new Date();
  const today = schoolDay(now);
  const monday = mondayOf(today);
  const [engagement, activity, lessons, challenges, review] = await Promise.all([
    getEngagement(studentId, now),
    readActivity(studentId),
    listLessons(studentId, level),
    countChallenges(studentId, monday),
    reviewState(studentId, today),
  ]);
  const unit = await unitGoal(lessons, level, lang);
  const days = activity.map((r) => r.day);
  const weekXp = periodStats(activity, "week", today).xp;
  const next = nextLesson(lessons);
  const lessonsHref = `/${lang}/app/lessons`;

  const goals: Goal[] = [
    { key: "days", done: engagement.activeThisWeek, total: WEEKLY_GOAL_DAYS, href: lessonsHref },
    { key: "xp", done: weekXp, total: WEEKLY_XP_GOAL, href: `/${lang}/app/games` },
    ...(unit ? [{ key: "unit" as const, done: unit.done, total: unit.total, name: unit.name, scope: unit.scope, href: next ? `${lessonsHref}/${next.id}` : lessonsHref }] : []),
    ...(review.total > 0 ? [{ key: "review" as const, done: review.total - review.due, total: review.total, href: `/${lang}/app/review` }] : []),
    { key: "challenge", done: challenges, total: WEEKLY_CHALLENGE_GOAL, href: `/${lang}/app/challenge` },
  ];

  return {
    today,
    streak: engagement.streak,
    record: Math.max(longestStreak(days), engagement.streak),
    activeToday: engagement.activeToday,
    week: weekOf(today).map((day, i) => ({ day, active: engagement.week[i] ?? false })),
    activeThisWeek: engagement.activeThisWeek,
    weeklyGoal: WEEKLY_GOAL_DAYS,
    stats: periodStats(activity, period, today),
    heatmap: monthHeatmap(activity, today),
    goals,
    nextLessonHref: next ? `${lessonsHref}/${next.id}` : lessonsHref,
  };
}
