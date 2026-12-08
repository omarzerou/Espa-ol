"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { DEFAULT_LOCALE, isLocale } from "@/i18n/config";
import { requireUser } from "@/lib/auth/dal";
import { recordActivity, XP_LESSON_DONE } from "@/lib/student/engagement";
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
  const lessonPath = `/${lang}/app/lessons/${lessonId}`;

  if (!done) {
    const { error } = await supabase.from("progress").delete().eq("student_id", ctx.userId).eq("lesson_id", lessonId);
    if (error) console.error("progress delete failed:", error.code);
    revalidatePath(`/${lang}/app`, "layout");
    redirect(`${lessonPath}${error ? "?status=error" : ""}`);
  }

  const { data: before } = await supabase
    .from("progress")
    .select("lesson_id")
    .eq("student_id", ctx.userId)
    .eq("lesson_id", lessonId)
    .maybeSingle();
  const { error } = await supabase
    .from("progress")
    .upsert({ student_id: ctx.userId, lesson_id: lessonId }, { ignoreDuplicates: true });
  if (error) {
    console.error("progress update failed:", error.code);
    redirect(`${lessonPath}?status=error`);
  }
  // XP only the first time a lesson is completed.
  await recordActivity(before ? 0 : XP_LESSON_DONE);
  revalidatePath(`/${lang}/app`, "layout");
  redirect(`${lessonPath}?done=1`);
}

// Private notes on a lesson (RLS: own rows only).
export async function saveLessonNote(formData: FormData): Promise<void> {
  const rawLang = String(formData.get("lang") ?? "");
  const lang = isLocale(rawLang) ? rawLang : DEFAULT_LOCALE;
  const ctx = await requireUser(lang);
  const lessonId = String(formData.get("lessonId") ?? "");
  if (ctx.profile.role !== "student" || !UUID_RE.test(lessonId)) return;
  const body = String(formData.get("body") ?? "").slice(0, 4000);

  const supabase = await createClient();
  const { error } = await supabase
    .from("lesson_notes")
    .upsert({ student_id: ctx.userId, lesson_id: lessonId, body, updated_at: new Date().toISOString() });
  if (error) console.error("note save failed:", error.code);
  redirect(`/${lang}/app/lessons/${lessonId}?tab=notes&status=${error ? "error" : "notes"}`);
}

