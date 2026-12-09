import "server-only";
import { redirect } from "next/navigation";
import type { Locale } from "@/i18n/config";
import { computeAccess, type Access } from "@/lib/auth/access";
import { homePathFor, requireUser, type AuthContext } from "@/lib/auth/dal";
import type { LevelCode, Profile, Subscription } from "@/lib/auth/types";
import { getEngagement, type Engagement } from "@/lib/student/engagement";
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
  phone: string | null;
  access: Access;
  lessonsDone: number;
  /** Last school day with activity (YYYY-MM-DD), null if never. */
  lastActiveDay: string | null;
}

export async function listMyStudents(ctx: AuthContext): Promise<TeacherStudent[]> {
  const supabase = await createClient();
  const { data: students } = await supabase
    .from("profiles")
    .select("id, full_name, email, level, phone")
    .eq("teacher_id", ctx.userId)
    .order("full_name")
    .returns<Pick<Profile, "id" | "full_name" | "email" | "level" | "phone">[]>();
  const ids = (students ?? []).map((s) => s.id);
  if (ids.length === 0) return [];

  const [subs, progress, activity] = await Promise.all([
    supabase.from("subscriptions").select("id, student_id, plan, starts_at, expires_at, notes").in("student_id", ids).returns<Subscription[]>(),
    supabase.from("progress").select("student_id").in("student_id", ids),
    supabase.from("student_activity").select("student_id, day").in("student_id", ids).order("day", { ascending: false }).limit(1000),
  ]);
  const lastDay = new Map<string, string>();
  for (const row of (activity.data ?? []) as { student_id: string; day: string }[]) {
    if (!lastDay.has(row.student_id)) lastDay.set(row.student_id, row.day);
  }
  return (students ?? []).map((s) => ({
    ...s,
    access: computeAccess((subs.data ?? []).filter((x) => x.student_id === s.id)),
    lessonsDone: (progress.data ?? []).filter((p) => p.student_id === s.id).length,
    lastActiveDay: lastDay.get(s.id) ?? null,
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
  only_my_students: boolean;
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
    .select("id, title, level, starts_at, duration_min, max_students, meet_url, only_my_students")
    .eq("teacher_id", ctx.userId)
    .order("starts_at", { ascending: false })
    .limit(100)
    .returns<TeacherLiveClass[]>();
  return data ?? [];
}

export interface StudentLessonState {
  id: string;
  sort: number;
  title: Partial<Record<Locale, string>>;
  done: boolean;
}

export interface TeacherStudentDetail {
  student: Pick<Profile, "id" | "full_name" | "email" | "level" | "phone" | "photo_path">;
  access: Access;
  lessons: StudentLessonState[];
  engagement: Engagement;
  note: string;
}

/** One of the teacher's students (null if she is not hers: RLS returns nothing). */
export async function getMyStudent(ctx: AuthContext, studentId: string, now: Date): Promise<TeacherStudentDetail | null> {
  const supabase = await createClient();
  const { data: student } = await supabase
    .from("profiles")
    .select("id, full_name, email, level, phone, photo_path")
    .eq("id", studentId)
    .eq("teacher_id", ctx.userId)
    .maybeSingle<TeacherStudentDetail["student"]>();
  if (!student) return null;

  const [subs, lessons, progress, engagement, note] = await Promise.all([
    supabase.from("subscriptions").select("id, student_id, plan, starts_at, expires_at, notes").eq("student_id", student.id).returns<Subscription[]>(),
    supabase.from("lessons").select("id, sort, title").eq("level", student.level).eq("published", true).order("sort"),
    supabase.from("progress").select("lesson_id").eq("student_id", student.id),
    getEngagement(student.id, now),
    supabase.from("teacher_notes").select("body").eq("teacher_id", ctx.userId).eq("student_id", student.id).maybeSingle<{ body: string }>(),
  ]);
  const done = new Set((progress.data ?? []).map((p) => p.lesson_id as string));
  return {
    student,
    access: computeAccess(subs.data ?? [], now),
    lessons: ((lessons.data ?? []) as Omit<StudentLessonState, "done">[]).map((l) => ({ ...l, done: done.has(l.id) })),
    engagement,
    note: note.data?.body ?? "",
  };
}

/** A class of the teacher, to edit it (null if it is not hers). */
export async function getMyLiveClass(ctx: AuthContext, id: string): Promise<TeacherLiveClass | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("live_classes")
    .select("id, title, level, starts_at, duration_min, max_students, meet_url, only_my_students")
    .eq("id", id)
    .eq("teacher_id", ctx.userId)
    .maybeSingle<TeacherLiveClass>();
  return data ?? null;
}
