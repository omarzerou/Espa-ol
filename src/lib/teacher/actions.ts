"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/i18n/config";
import { logActivity } from "@/lib/auth/security";
import { parseClassForm } from "@/lib/live/class-form";
import { createClient } from "@/lib/supabase/server";
import { requireTeacher } from "./queries";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function str(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function langOf(formData: FormData): Locale {
  const lang = str(formData, "lang");
  return isLocale(lang) ? lang : DEFAULT_LOCALE;
}

function done(lang: Locale, ok: boolean): never {
  revalidatePath(`/${lang}/teacher`, "layout");
  redirect(`/${lang}/teacher/live?status=${ok ? "saved" : "error"}`);
}

export async function createLiveClass(formData: FormData): Promise<void> {
  const lang = langOf(formData);
  const ctx = await requireTeacher(lang);
  const fields = await parseClassForm(formData);
  if (!fields) done(lang, false);

  const supabase = await createClient();
  const { error } = await supabase.from("live_classes").insert({ ...fields, teacher_id: ctx.userId });
  await logActivity({ action: "teacher_live_created", userId: ctx.userId, email: ctx.email, meta: { level: fields.level } });
  done(lang, !error);
}

export async function updateLiveClass(formData: FormData): Promise<void> {
  const lang = langOf(formData);
  const ctx = await requireTeacher(lang);
  const id = str(formData, "classId");
  const fields = await parseClassForm(formData);
  if (!UUID_RE.test(id) || !fields) done(lang, false);

  const supabase = await createClient();
  // RLS limits the update to the teacher's own classes.
  const { error } = await supabase.from("live_classes").update(fields).eq("id", id).eq("teacher_id", ctx.userId);
  await logActivity({ action: "teacher_live_updated", userId: ctx.userId, email: ctx.email, meta: { classId: id } });
  done(lang, !error);
}

export async function deleteLiveClass(formData: FormData): Promise<void> {
  const lang = langOf(formData);
  const ctx = await requireTeacher(lang);
  const id = str(formData, "classId");
  if (!UUID_RE.test(id)) done(lang, false);

  const supabase = await createClient();
  // RLS limits the delete to the teacher's own classes.
  const { error } = await supabase.from("live_classes").delete().eq("id", id).eq("teacher_id", ctx.userId);
  await logActivity({ action: "teacher_live_deleted", userId: ctx.userId, email: ctx.email, meta: { classId: id } });
  done(lang, !error);
}

const MAX_NOTE = 4000;

// Private note of the teacher about one of her students (RLS: only her own students).
export async function saveTeacherNote(formData: FormData): Promise<void> {
  const lang = langOf(formData);
  const ctx = await requireTeacher(lang);
  const studentId = str(formData, "studentId");
  if (!UUID_RE.test(studentId)) redirect(`/${lang}/teacher`);
  const body = str(formData, "note").slice(0, MAX_NOTE);

  const supabase = await createClient();
  const { error } = await supabase
    .from("teacher_notes")
    .upsert({ teacher_id: ctx.userId, student_id: studentId, body, updated_at: new Date().toISOString() });
  revalidatePath(`/${lang}/teacher/students/${studentId}`);
  redirect(`/${lang}/teacher/students/${studentId}?status=${error ? "error" : "saved"}#note`);
}
