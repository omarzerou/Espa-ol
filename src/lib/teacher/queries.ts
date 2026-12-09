import "server-only";
import { redirect } from "next/navigation";
import type { Locale } from "@/i18n/config";
import { computeAccess, type Access } from "@/lib/auth/access";
import { homePathFor, requireUser, type AuthContext } from "@/lib/auth/dal";
import type { LevelCode, Profile, Subscription } from "@/lib/auth/types";
import { getEngagement, schoolDay, type Engagement } from "@/lib/student/engagement";
import { addDays, streakFrom, weekOf } from "@/lib/teacher/days";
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
  photo_path: string | null;
  access: Access;
  /** Every lesson she completed, any level. */
  lessonsDone: number;
  /** Published lessons of her current level, and how many of them she completed. */
  levelTotal: number;
  levelDone: number;
  /** Consecutive active days ending today or yesterday. */
  streak: number;
  /** Last school day with activity (YYYY-MM-DD), null if never. */
  lastActiveDay: string | null;
}

interface ActivityRow {
  student_id: string;
  day: string;
  xp: number;
}

interface ProgressRow {
  student_id: string;
  lesson_id: string;
  completed_at: string;
}

interface StudentsData {
  students: TeacherStudent[];
  activity: ActivityRow[];
  progress: ProgressRow[];
}

const ACTIVITY_ROWS = 5000;

async function loadMyStudents(ctx: AuthContext, now: Date): Promise<StudentsData> {
  const supabase = await createClient();
  const { data: students } = await supabase
    .from("profiles")
    .select("id, full_name, email, level, phone, photo_path")
    .eq("teacher_id", ctx.userId)
    .order("full_name")
    .returns<Pick<Profile, "id" | "full_name" | "email" | "level" | "phone" | "photo_path">[]>();
  const ids = (students ?? []).map((s) => s.id);
  if (ids.length === 0) return { students: [], activity: [], progress: [] };

  const [subs, progress, activity, lessons] = await Promise.all([
    supabase.from("subscriptions").select("id, student_id, plan, starts_at, expires_at, notes").in("student_id", ids).returns<Subscription[]>(),
    supabase.from("progress").select("student_id, lesson_id, completed_at").in("student_id", ids).returns<ProgressRow[]>(),
    supabase.from("student_activity").select("student_id, day, xp").in("student_id", ids).order("day", { ascending: false }).limit(ACTIVITY_ROWS).returns<ActivityRow[]>(),
    supabase.from("lessons").select("id, level").eq("published", true).returns<{ id: string; level: LevelCode }[]>(),
  ]);
  const activityRows = activity.data ?? [];
  const progressRows = progress.data ?? [];
  const lessonRows = lessons.data ?? [];
  const today = schoolDay(now);

  const daysOf = new Map<string, Set<string>>();
  const lastDay = new Map<string, string>();
  for (const row of activityRows) {
    const set = daysOf.get(row.student_id) ?? new Set<string>();
    set.add(row.day);
    daysOf.set(row.student_id, set);
    if (!lastDay.has(row.student_id)) lastDay.set(row.student_id, row.day);
  }

  const list = (students ?? []).map((s) => {
    const levelLessons = new Set(lessonRows.filter((l) => l.level === s.level).map((l) => l.id));
    const mine = progressRows.filter((p) => p.student_id === s.id);
    return {
      ...s,
      access: computeAccess((subs.data ?? []).filter((x) => x.student_id === s.id), now),
      lessonsDone: mine.length,
      levelTotal: levelLessons.size,
      levelDone: mine.filter((p) => levelLessons.has(p.lesson_id)).length,
      streak: streakFrom(daysOf.get(s.id) ?? new Set(), today),
      lastActiveDay: lastDay.get(s.id) ?? null,
    };
  });
  return { students: list, activity: activityRows, progress: progressRows };
}

export async function listMyStudents(ctx: AuthContext, now: Date = new Date()): Promise<TeacherStudent[]> {
  return (await loadMyStudents(ctx, now)).students;
}

export interface TeacherDashboard {
  students: TeacherStudent[];
  schedule: TeacherSchedule;
  today: string;
  /** Monday..Sunday of this school week, with the lessons her students completed each day. */
  week: { day: string; lessons: number }[];
  activeThisWeek: number;
  activeLastWeek: number;
  lessonsThisWeek: number;
  xpThisWeek: number;
  classesThisMonth: number;
}

/** Everything the teacher home shows, from her own students and classes only (RLS). */
export async function getTeacherDashboard(ctx: AuthContext, now: Date): Promise<TeacherDashboard> {
  const [{ students, activity, progress }, schedule] = await Promise.all([loadMyStudents(ctx, now), getMySchedule(ctx)]);
  const today = schoolDay(now);
  const thisWeek = weekOf(today);
  const lastWeek = weekOf(addDays(thisWeek[0], -1));
  const activeIn = (days: string[]) => new Set(activity.filter((a) => days.includes(a.day)).map((a) => a.student_id)).size;

  const lessonsByDay = new Map<string, number>();
  for (const p of progress) {
    const day = schoolDay(new Date(p.completed_at));
    if (thisWeek.includes(day)) lessonsByDay.set(day, (lessonsByDay.get(day) ?? 0) + 1);
  }
  const month = today.slice(0, 7);
  const allClasses = [...schedule.upcoming, ...schedule.past];

  return {
    students,
    schedule,
    today,
    week: thisWeek.map((day) => ({ day, lessons: lessonsByDay.get(day) ?? 0 })),
    activeThisWeek: activeIn(thisWeek),
    activeLastWeek: activeIn(lastWeek),
    lessonsThisWeek: [...lessonsByDay.values()].reduce((sum, n) => sum + n, 0),
    xpThisWeek: activity.filter((a) => thisWeek.includes(a.day)).reduce((sum, a) => sum + a.xp, 0),
    classesThisMonth: allClasses.filter((c) => schoolDay(new Date(c.starts_at)).startsWith(month)).length,
  };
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
