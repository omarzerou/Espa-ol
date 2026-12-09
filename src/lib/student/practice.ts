import "server-only";
import type { LevelCode } from "@/lib/auth/types";
import { safeExercises, safeVocab } from "@/lib/content/format";
import type { Exercise, I18nText, VocabItem } from "@/lib/content/types";
import { MIN_WORDS } from "@/lib/practice/build";
import { createClient } from "@/lib/supabase/server";
import { reviewableLevels } from "@/lib/student/queries";

// Reads for the games, the daily challenge and the "Review" section. RLS limits lessons to the
// ones the student's plan opens, and review/challenge rows to her own.

export interface PracticeLesson {
  id: string;
  level: LevelCode;
  sort: number;
  title: I18nText;
  vocab: VocabItem[];
  exercises: Exercise[];
}

const LESSON_COLUMNS = "id, level, sort, title, vocab, exercises";

function toPracticeLesson(row: Record<string, unknown>): PracticeLesson {
  return {
    id: row.id as string,
    level: row.level as LevelCode,
    sort: row.sort as number,
    title: (row.title ?? {}) as I18nText,
    vocab: safeVocab(row.vocab),
    exercises: safeExercises(row.exercises),
  };
}

/** One lesson's practice material, if the student may open it. */
export async function getPracticeLesson(lessonId: string, studentLevel: LevelCode): Promise<PracticeLesson | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("lessons").select(LESSON_COLUMNS).eq("id", lessonId).maybeSingle();
  if (!data) return null;
  const lesson = toPracticeLesson(data);
  return reviewableLevels(studentLevel).includes(lesson.level) ? lesson : null;
}

/** Every lesson she may open, with its practice material, in course order. */
export async function listPracticeLessons(level: LevelCode): Promise<PracticeLesson[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("lessons").select(LESSON_COLUMNS).in("level", reviewableLevels(level)).order("level").order("sort");
  return (data ?? []).map(toPracticeLesson);
}

export interface PracticePool {
  vocab: VocabItem[];
  exercises: Exercise[];
}

/** Words for the daily challenge: lessons she has finished, or her level when that is too few. */
export async function getPracticePool(studentId: string, level: LevelCode): Promise<PracticePool> {
  const supabase = await createClient();
  const [lessons, progress] = await Promise.all([
    supabase.from("lessons").select(LESSON_COLUMNS).in("level", reviewableLevels(level)).order("sort"),
    supabase.from("progress").select("lesson_id").eq("student_id", studentId),
  ]);
  const all = (lessons.data ?? []).map(toPracticeLesson);
  const done = new Set((progress.data ?? []).map((p) => p.lesson_id as string));
  const finished = all.filter((l) => done.has(l.id));
  const source = finished.flatMap((l) => l.vocab).length >= MIN_WORDS + 1 ? finished : all.filter((l) => l.level === level);
  return { vocab: source.flatMap((l) => l.vocab), exercises: source.flatMap((l) => l.exercises) };
}

/** Ids of the lessons she may open (her level and below), for their recordings. */
export async function practiceLessonIds(level: LevelCode): Promise<string[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("lessons").select("id").in("level", reviewableLevels(level));
  return (data ?? []).map((r) => r.id as string);
}

/** Every word the student could have practised (to check what the browser reports). */
export async function knownWords(level: LevelCode): Promise<Map<string, string>> {
  const supabase = await createClient();
  const { data } = await supabase.from("lessons").select("vocab").in("level", reviewableLevels(level));
  const map = new Map<string, string>();
  for (const row of data ?? []) for (const w of safeVocab(row.vocab)) map.set(w.es, w.ar);
  return map;
}

export async function challengeDoneToday(studentId: string, today: string): Promise<number | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("daily_challenges")
    .select("score")
    .eq("student_id", studentId)
    .eq("day", today)
    .maybeSingle<{ score: number }>();
  return data?.score ?? null;
}

export interface ReviewWord extends VocabItem {
  box: number;
  due_on: string;
  misses: number;
}

export const REVIEW_SESSION = 12;

/** Words due for review today (or overdue). */
export async function countDueReview(studentId: string, today: string): Promise<number> {
  const supabase = await createClient();
  const { count } = await supabase
    .from("review_words")
    .select("es", { count: "exact", head: true })
    .eq("student_id", studentId)
    .lte("due_on", today);
  return count ?? 0;
}

export async function listReviewWords(studentId: string): Promise<ReviewWord[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("review_words")
    .select("es, ar, box, due_on, misses")
    .eq("student_id", studentId)
    .order("due_on")
    .order("misses", { ascending: false })
    .limit(500)
    .returns<ReviewWord[]>();
  return data ?? [];
}
