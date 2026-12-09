import type { Locale } from "@/i18n/config";
import type { LevelCode, PlanType } from "@/lib/auth/types";

// Lesson content shared by the admin editor, the student pages and the games.

export type I18nText = Partial<Record<Locale, string>>;

export interface VocabItem {
  es: string;
  ar: string;
  note?: string;
}

/** Choose the right answer among options. */
export interface ChooseExercise {
  type: "choose";
  prompt: string;
  answer: string;
  options: string[];
}
/** Put the Spanish words of a sentence in order (the Arabic meaning is shown). */
export interface OrderExercise {
  type: "order";
  es: string;
  ar: string;
}
/** Complete the gap (written ___ in the sentence). */
export interface FillExercise {
  type: "fill";
  text: string;
  answer: string;
  options: string[];
}
export type Exercise = ChooseExercise | OrderExercise | FillExercise;
export const EXERCISE_TYPES = ["choose", "order", "fill"] as const;

export const FILE_KINDS = ["video", "pdf", "audio", "image"] as const;
export type FileKind = (typeof FILE_KINDS)[number];

export const VIDEO_KINDS = ["none", "upload", "url"] as const;
export type VideoKind = (typeof VIDEO_KINDS)[number];

export interface LessonFile {
  id: string;
  lesson_id: string;
  kind: FileKind;
  path: string;
  name: string;
  size_bytes: number;
  mime: string;
  sort: number;
}

export interface LessonFull {
  id: string;
  level: LevelCode;
  unit_id: string | null;
  sort: number;
  title: I18nText;
  description: I18nText;
  body: I18nText;
  vocab: VocabItem[];
  exercises: Exercise[];
  video_kind: VideoKind;
  video_url: string | null;
  published: boolean;
  min_plan: PlanType;
  updated_at: string;
}

export interface Unit {
  id: string;
  level: LevelCode;
  sort: number;
  title: I18nText;
}

export interface LevelRow {
  code: LevelCode;
  sort: number;
  available: boolean;
  title: I18nText;
  description: I18nText;
}

export const MEDIA_BUCKET = "lesson-media";
/** Supabase free plan: 50 MB per file. */
export const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;

export const ALLOWED_MIME: Record<FileKind, readonly string[]> = {
  video: ["video/mp4", "video/webm"],
  pdf: ["application/pdf"],
  audio: ["audio/mpeg", "audio/mp4", "audio/x-m4a", "audio/aac", "audio/wav", "audio/x-wav", "audio/ogg", "audio/webm"],
  image: ["image/jpeg", "image/png", "image/webp", "image/gif"],
};

export function pick(text: I18nText | null | undefined, lang: Locale): string {
  return text?.[lang] || text?.es || text?.ar || "";
}
