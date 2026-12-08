import "server-only";
import type { Locale } from "@/i18n/config";
import { requireSuperadmin } from "@/lib/auth/dal";
import type { LevelCode } from "@/lib/auth/types";
import { createClient } from "@/lib/supabase/server";
import { safeExercises, safeVocab } from "./format";
import type { LessonFile, LessonFull, LevelRow, Unit } from "./types";

// Reads for the content manager (superadmin only).

const LESSON_COLUMNS =
  "id, level, unit_id, sort, title, description, body, vocab, exercises, video_kind, video_url, published, min_plan, updated_at";

export interface LevelSummary extends LevelRow {
  lessons: number;
  published: number;
  units: number;
}

export async function listLevelsAdmin(lang: Locale): Promise<LevelSummary[]> {
  await requireSuperadmin(lang);
  const supabase = await createClient();
  const [levels, lessons, units] = await Promise.all([
    supabase.from("levels").select("code, sort, available, title, description").order("sort").returns<LevelRow[]>(),
    supabase.from("lessons").select("level, published"),
    supabase.from("units").select("level"),
  ]);
  return (levels.data ?? []).map((l) => {
    const mine = (lessons.data ?? []).filter((x) => x.level === l.code);
    return {
      ...l,
      lessons: mine.length,
      published: mine.filter((x) => x.published).length,
      units: (units.data ?? []).filter((u) => u.level === l.code).length,
    };
  });
}

function normalize(row: LessonFull): LessonFull {
  return { ...row, vocab: safeVocab(row.vocab), exercises: safeExercises(row.exercises) };
}

export async function getLevelContent(lang: Locale, level: LevelCode) {
  await requireSuperadmin(lang);
  const supabase = await createClient();
  const [lvl, units, lessons, files] = await Promise.all([
    supabase.from("levels").select("code, sort, available, title, description").eq("code", level).maybeSingle<LevelRow>(),
    supabase.from("units").select("id, level, sort, title").eq("level", level).order("sort").returns<Unit[]>(),
    supabase.from("lessons").select(LESSON_COLUMNS).eq("level", level).order("sort").returns<LessonFull[]>(),
    supabase.from("lesson_files").select("lesson_id, kind"),
  ]);
  const counts = new Map<string, Record<string, number>>();
  for (const f of files.data ?? []) {
    const c = counts.get(f.lesson_id) ?? {};
    c[f.kind] = (c[f.kind] ?? 0) + 1;
    counts.set(f.lesson_id, c);
  }
  return {
    level: lvl.data,
    units: units.data ?? [],
    lessons: (lessons.data ?? []).map(normalize),
    fileCounts: counts,
  };
}

export async function getLessonAdmin(lang: Locale, id: string) {
  await requireSuperadmin(lang);
  const supabase = await createClient();
  const { data: lesson } = await supabase.from("lessons").select(LESSON_COLUMNS).eq("id", id).maybeSingle<LessonFull>();
  if (!lesson) return null;
  const [units, files] = await Promise.all([
    supabase.from("units").select("id, level, sort, title").eq("level", lesson.level).order("sort").returns<Unit[]>(),
    supabase.from("lesson_files").select("id, lesson_id, kind, path, name, size_bytes, mime, sort").eq("lesson_id", id).order("kind").order("sort").returns<LessonFile[]>(),
  ]);
  return { lesson: normalize(lesson), units: units.data ?? [], files: files.data ?? [] };
}

export interface MediaRow extends LessonFile {
  lessonTitle: Record<string, string>;
  level: LevelCode;
}

/** Every uploaded file with the lesson that uses it, for the media library. */
export async function listMedia(lang: Locale): Promise<MediaRow[]> {
  await requireSuperadmin(lang);
  const supabase = await createClient();
  const { data } = await supabase
    .from("lesson_files")
    .select("id, lesson_id, kind, path, name, size_bytes, mime, sort, lessons(title, level)")
    .order("created_at", { ascending: false })
    .limit(500);
  return (data ?? []).map((row) => {
    const { lessons, ...file } = row as unknown as LessonFile & { lessons: { title: Record<string, string>; level: LevelCode } | null };
    return { ...file, lessonTitle: lessons?.title ?? {}, level: lessons?.level ?? "A1" };
  });
}
