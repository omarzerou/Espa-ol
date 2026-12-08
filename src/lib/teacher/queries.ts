import "server-only";
import { redirect } from "next/navigation";
import type { Locale } from "@/i18n/config";
import { computeAccess, type Access } from "@/lib/auth/access";
import { homePathFor, requireUser, type AuthContext } from "@/lib/auth/dal";
import type { LevelCode, Profile, Subscription } from "@/lib/auth/types";
import { createClient } from "@/lib/supabase/server";

// Teacher reads. RLS only returns the teacher's own students and own live classes.

export async function requireTeacher(lang: Locale): Promise<AuthContext> {
  const ctx = await requireUser(lang);
  if (ctx.profile.role !== "teacher") redirect(homePathFor(lang, ctx.profile.role));
  return ctx;
}

export interface TeacherStudent {
  id: string;
  full_name: string;
  email: string;
  level: LevelCode;
  access: Access;
  lessonsDone: number;
}

export async function listMyStudents(ctx: AuthContext): Promise<TeacherStudent[]> {
  const supabase = await createClient();
  const { data: students } = await supabase
    .from("profiles")
    .select("id, full_name, email, level")
    .eq("teacher_id", ctx.userId)
    .order("full_name")
    .returns<Pick<Profile, "id" | "full_name" | "email" | "level">[]>();
  const ids = (students ?? []).map((s) => s.id);
  if (ids.length === 0) return [];

  const [subs, progress] = await Promise.all([
    supabase.from("subscriptions").select("id, student_id, plan, starts_at, expires_at, notes").in("student_id", ids).returns<Subscription[]>(),
    supabase.from("progress").select("student_id").in("student_id", ids),
  ]);
  return (students ?? []).map((s) => ({
    ...s,
    access: computeAccess((subs.data ?? []).filter((x) => x.student_id === s.id)),
    lessonsDone: (progress.data ?? []).filter((p) => p.student_id === s.id).length,
  }));
}

export interface TeacherLiveClass {
  id: string;
  title: string;
  level: LevelCode;
  starts_at: string;
  duration_min: number;
  max_students: number;
  meet_url: string | null;
}

export interface TeacherSchedule {
  upcoming: TeacherLiveClass[];
  past: TeacherLiveClass[];
}

/** The teacher's classes, split into not-finished (soonest first) and finished (latest first). */
export async function getMySchedule(ctx: AuthContext): Promise<TeacherSchedule> {
  const classes = await listMyLiveClasses(ctx);
  const now = Date.now();
  const isOver = (c: TeacherLiveClass) => Date.parse(c.starts_at) + c.duration_min * 60_000 < now;
  return { upcoming: classes.filter((c) => !isOver(c)).reverse(), past: classes.filter(isOver) };
}

async function listMyLiveClasses(ctx: AuthContext): Promise<TeacherLiveClass[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("live_classes")
    .select("id, title, level, starts_at, duration_min, max_students, meet_url")
    .eq("teacher_id", ctx.userId)
    .order("starts_at", { ascending: false })
    .limit(100)
    .returns<TeacherLiveClass[]>();
  return data ?? [];
}
