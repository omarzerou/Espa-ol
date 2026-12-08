"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/i18n/config";
import { DEFAULT_DURATION_MIN, DEFAULT_GROUP_SIZE, isAllowedMeetingUrl } from "@/config/live";
import { getPublicSettings } from "@/lib/public-settings";
import { logActivity } from "@/lib/auth/security";
import { LEVEL_CODES } from "@/lib/auth/types";
import { createClient } from "@/lib/supabase/server";
import { requireTeacher } from "./queries";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const LOCAL_DATETIME_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
const MAX_TZ_OFFSET_MIN = 14 * 60;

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

/** "2026-12-10T18:30" typed in the teacher's browser + its getTimezoneOffset() -> UTC instant. */
function toUtc(local: string, offsetMin: number): Date | null {
  if (!LOCAL_DATETIME_RE.test(local) || !Number.isInteger(offsetMin) || Math.abs(offsetMin) > MAX_TZ_OFFSET_MIN) return null;
  const asUtc = Date.parse(`${local}:00Z`);
  return Number.isNaN(asUtc) ? null : new Date(asUtc + offsetMin * 60_000);
}

export async function createLiveClass(formData: FormData): Promise<void> {
  const lang = langOf(formData);
  const ctx = await requireTeacher(lang);
  const title = str(formData, "title").slice(0, 120);
  const level = LEVEL_CODES.find((l) => l === str(formData, "level"));
  const startsAt = toUtc(str(formData, "startsAt"), Number.parseInt(str(formData, "tzOffset") || "0", 10));
  const duration = Number.parseInt(str(formData, "duration") || String(DEFAULT_DURATION_MIN), 10);
  const { liveMaxStudents } = await getPublicSettings();
  const seats = Number.parseInt(str(formData, "seats") || String(Math.min(DEFAULT_GROUP_SIZE, liveMaxStudents)), 10);
  const meetUrl = str(formData, "meetUrl");
  const valid =
    title && level && startsAt &&
    duration >= 15 && duration <= 240 &&
    seats >= 1 && seats <= liveMaxStudents &&
    (meetUrl === "" || isAllowedMeetingUrl(meetUrl));
  if (!valid) done(lang, false);

  const supabase = await createClient();
  const { error } = await supabase.from("live_classes").insert({
    teacher_id: ctx.userId,
    title,
    level,
    starts_at: startsAt.toISOString(),
    duration_min: duration,
    max_students: seats,
    meet_url: meetUrl || null,
  });
  await logActivity({ action: "teacher_live_created", userId: ctx.userId, email: ctx.email, meta: { level } });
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
