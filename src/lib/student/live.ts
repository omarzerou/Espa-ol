import "server-only";
import type { LevelCode } from "@/lib/auth/types";
import { signedPhotoUrl } from "@/lib/account/photo";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

// Live classes for the student "Directos" page. RLS limits the rows to Pro students of the
// class level (and to the teacher's own group when the class is only for it).

export interface LiveTeacher {
  name: string;
  photo: string | null;
}

export interface StudentLiveClass {
  id: string;
  title: string;
  level: LevelCode;
  starts_at: string;
  duration_min: number;
  max_students: number;
  only_my_students: boolean;
  meet_url: string | null;
  teacher: LiveTeacher | null;
}

interface LiveRow extends Omit<StudentLiveClass, "teacher"> {
  teacher_id: string;
}

const PAST_DAYS = 30;
const MAX_ROWS = 40;

export interface StudentLive {
  classes: StudentLiveClass[];
  /** Server time of the read, so the first render on the client matches the server one. */
  readAt: number;
}

/** Classes from the last 30 days and every upcoming one, oldest first, with their teacher. */
export async function listStudentLive(): Promise<StudentLive> {
  const supabase = await createClient();
  const readAt = Date.now();
  const since = new Date(readAt - PAST_DAYS * 86_400_000).toISOString();
  const { data, error } = await supabase
    .from("live_classes")
    .select("id, title, level, starts_at, duration_min, max_students, only_my_students, meet_url, teacher_id")
    .gte("starts_at", since)
    .order("starts_at")
    .limit(MAX_ROWS)
    .returns<LiveRow[]>();
  if (error) {
    console.error("reading live classes failed:", error.message);
    return { classes: [], readAt };
  }
  const rows = data ?? [];
  const teachers = await teachersOf(rows.map((r) => r.teacher_id));
  return { classes: rows.map(({ teacher_id, ...row }) => ({ ...row, teacher: teachers.get(teacher_id) ?? null })), readAt };
}

// Students cannot read teacher profiles (RLS), so the name and photo of the teachers of the
// classes this student already sees are read on the server, nothing else.
async function teachersOf(ids: readonly string[]): Promise<Map<string, LiveTeacher>> {
  const unique = [...new Set(ids)];
  if (unique.length === 0) return new Map();
  const { data, error } = await createAdminClient()
    .from("profiles")
    .select("id, full_name, photo_path")
    .in("id", unique)
    .returns<{ id: string; full_name: string; photo_path: string | null }[]>();
  if (error) {
    console.error("reading live class teachers failed:", error.message);
    return new Map();
  }
  const entries = await Promise.all(
    (data ?? []).map(async (t) => [t.id, { name: t.full_name, photo: await signedPhotoUrl(t.photo_path) }] as const),
  );
  return new Map(entries);
}
