import "server-only";
import { redirect } from "next/navigation";
import type { Locale } from "@/i18n/config";
import { computeAccess, type Access } from "@/lib/auth/access";
import { homePathFor, requireUser, type AuthContext } from "@/lib/auth/dal";
import type { LevelCode, Subscription } from "@/lib/auth/types";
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
  return { ctx, access: computeAccess(data ?? []) };
}

export interface LessonRow {
  id: string;
  level: LevelCode;
  sort: number;
  title: Partial<Record<Locale, string>>;
  video_url: string | null;
  done: boolean;
}

export async function listLessons(studentId: string, level: LevelCode): Promise<LessonRow[]> {
  const supabase = await createClient();
  const [lessons, progress] = await Promise.all([
    supabase.from("lessons").select("id, level, sort, title, video_url").eq("level", level).order("sort"),
    supabase.from("progress").select("lesson_id").eq("student_id", studentId),
  ]);
  const done = new Set((progress.data ?? []).map((p) => p.lesson_id as string));
  return (lessons.data ?? []).map((l) => ({ ...(l as Omit<LessonRow, "done">), done: done.has(l.id as string) }));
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
