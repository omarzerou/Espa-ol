import "server-only";
import { DEFAULT_DURATION_MIN, DEFAULT_GROUP_SIZE, isAllowedMeetingUrl } from "@/config/live";
import { LEVEL_CODES, type LevelCode } from "@/lib/auth/types";
import { getPublicSettings } from "@/lib/public-settings";

// The live-class form shared by the teacher panel and Admin > Live classes.

const LOCAL_DATETIME_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
const MAX_TZ_OFFSET_MIN = 14 * 60;

function str(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

/** "2026-12-10T18:30" typed in the teacher's browser + its getTimezoneOffset() -> UTC instant. */
function toUtc(local: string, offsetMin: number): Date | null {
  if (!LOCAL_DATETIME_RE.test(local) || !Number.isInteger(offsetMin) || Math.abs(offsetMin) > MAX_TZ_OFFSET_MIN) return null;
  const asUtc = Date.parse(`${local}:00Z`);
  return Number.isNaN(asUtc) ? null : new Date(asUtc + offsetMin * 60_000);
}

export interface ClassFields {
  title: string;
  level: LevelCode;
  starts_at: string;
  duration_min: number;
  max_students: number;
  meet_url: string | null;
  only_my_students: boolean;
}

/** Validated fields of the class form, or null. Shared with the admin's class form. */
export async function parseClassForm(formData: FormData): Promise<ClassFields | null> {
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
  if (!valid) return null;
  return {
    title,
    level,
    starts_at: startsAt.toISOString(),
    duration_min: duration,
    max_students: seats,
    meet_url: meetUrl || null,
    only_my_students: formData.get("onlyMine") === "on",
  };
}

