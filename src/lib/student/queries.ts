import "server-only";
import { redirect } from "next/navigation";
import type { Locale } from "@/i18n/config";
import { computeAccess, type Access } from "@/lib/auth/access";
import { homePathFor, requireUser, type AuthContext } from "@/lib/auth/dal";
import { LEVEL_CODES, type LevelCode, type Subscription } from "@/lib/auth/types";
import { safeExercises, safeVocab } from "@/lib/content/format";
import type { Exercise, VocabItem } from "@/lib/content/types";

export type { VocabItem };
import { getPublicSettings } from "@/lib/public-settings";
import { createClient } from "@/lib/supabase/server";

// Student reads. RLS returns only the student's own rows, and lessons/live classes only
// while the plan is active (live classes: Pro and same level only).

export interface StudentState {
  ctx: AuthContext;
  access: Access;
}

export async function requireStudent(lang: Locale): Promise<StudentState> {
  const ctx = await requireUser(lang);
  if (ctx.profile.role !== "student") redirect(homePathFor(lang, ctx.profile.role));
  const supabase = await createClient();
  const { data } = await supabase
    .from("subscriptions")
    .select("id, student_id, plan, starts_at, expires_at, notes")
    .eq("student_id", ctx.userId)
    .returns<Subscription[]>();
  const { expiryWarningDays } = await getPublicSettings();
  return { ctx, access: computeAccess(data ?? [], new Date(), expiryWarningDays) };
}

export interface LessonRow {
  id: string;
  level: LevelCode;
  sort: number;
  title: Partial<Record<Locale, string>>;
  description: Partial<Record<Locale, string>>;
  vocab: VocabItem[];
  exercises: Exercise[];
  body: Partial<Record<Locale, string>>;
  video_kind: "none" | "upload" | "url";
  video_url: string | null;
  done: boolean;
}

export async function listLessons(studentId: string, level: LevelCode): Promise<LessonRow[]> {
  const supabase = await createClient();
  const [lessons, progress] = await Promise.all([
    supabase.from("lessons").select("id, level, sort, title, description, vocab, exercises, body, video_kind, video_url").eq("level", level).order("sort"),
    supabase.from("progress").select("lesson_id").eq("student_id", studentId),
  ]);
  const done = new Set((progress.data ?? []).map((p) => p.lesson_id as string));
  return (lessons.data ?? []).map((l) => {
    const row = l as Omit<LessonRow, "done">;
    return { ...row, vocab: safeVocab(row.vocab), exercises: safeExercises(row.exercises), done: done.has(row.id) };
  });
}

/** Levels a student may open: hers and the ones below (to review). */
export function reviewableLevels(level: LevelCode): LevelCode[] {
  return LEVEL_CODES.slice(0, LEVEL_CODES.indexOf(level) + 1);
}

/** Level of a lesson the student can read (RLS), or null. */
export async function lessonLevel(lessonId: string): Promise<LevelCode | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("lessons").select("level").eq("id", lessonId).maybeSingle<{ level: LevelCode }>();
  return data?.level ?? null;
}

/** First lesson not done yet (null when the level is complete). */
export function nextLesson(lessons: readonly LessonRow[]): LessonRow | null {
  return lessons.find((l) => !l.done) ?? null;
}

export async function getLessonNote(studentId: string, lessonId: string): Promise<string> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("lesson_notes")
    .select("body")
    .eq("student_id", studentId)
    .eq("lesson_id", lessonId)
    .maybeSingle<{ body: string }>();
  return data?.body ?? "";
}

export interface LiveClassForStudent {
  id: string;
  title: string;
  level: LevelCode;
  starts_at: string;
  duration_min: number;
  meet_url: string | null;
}

/** Classes that have not finished yet (RLS already limits them to Pro students of that level). */
export async function listUpcomingLive(): Promise<LiveClassForStudent[]> {
  const supabase = await createClient();
  const since = new Date(Date.now() - 4 * 3_600_000).toISOString();
  const { data } = await supabase
    .from("live_classes")
    .select("id, title, level, starts_at, duration_min, meet_url")
    .gte("starts_at", since)
    .order("starts_at")
    .limit(20)
    .returns<LiveClassForStudent[]>();
  const now = Date.now();
  return (data ?? []).filter((c) => Date.parse(c.starts_at) + c.duration_min * 60_000 > now);
}

export function lessonTitle(lesson: Pick<LessonRow, "title" | "sort">, lang: Locale): string {
  return lesson.title[lang] || lesson.title.es || `#${lesson.sort}`;
}
