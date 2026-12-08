"use server";
import { revalidatePath } from "next/cache";
import { DEFAULT_LOCALE, isLocale } from "@/i18n/config";
import { requireUser } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Marks a lesson as done (or undoes it). RLS only lets a student write their own progress
// while their plan is active.
export async function setLessonDone(formData: FormData): Promise<void> {
  const rawLang = String(formData.get("lang") ?? "");
  const lang = isLocale(rawLang) ? rawLang : DEFAULT_LOCALE;
  const ctx = await requireUser(lang);
  const lessonId = String(formData.get("lessonId") ?? "");
  if (ctx.profile.role !== "student" || !UUID_RE.test(lessonId)) return;

  const supabase = await createClient();
  const done = formData.get("done") === "true";
  const { error } = done
    ? await supabase.from("progress").upsert({ student_id: ctx.userId, lesson_id: lessonId }, { ignoreDuplicates: true })
    : await supabase.from("progress").delete().eq("student_id", ctx.userId).eq("lesson_id", lessonId);
  if (error) console.error("progress update failed:", error.code);
  revalidatePath(`/${lang}/app`, "layout");
}
