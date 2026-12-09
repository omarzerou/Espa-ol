import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { audioKey, type AudioMap } from "./audio";
import { MEDIA_BUCKET, type LessonFile } from "./types";

const SIGNED_URL_SECONDS = 60 * 60;

export interface SignedFile extends LessonFile {
  url: string;
}

/**
 * Files of a lesson with short-lived links. The file list is read as the signed-in user, so RLS
 * only returns files of lessons this user may open (published, right plan, active); only then
 * does the server sign the links.
 */
export async function getSignedLessonFiles(lessonId: string): Promise<SignedFile[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("lesson_files")
    .select("id, lesson_id, kind, path, name, size_bytes, mime, sort")
    .eq("lesson_id", lessonId)
    .order("sort")
    .returns<LessonFile[]>();
  const files = data ?? [];
  if (files.length === 0) return [];
  const { data: signed, error } = await createAdminClient()
    .storage.from(MEDIA_BUCKET)
    .createSignedUrls(files.map((f) => f.path), SIGNED_URL_SECONDS);
  if (error) {
    console.error("signing lesson files failed:", error.message);
    return [];
  }
  const byPath = new Map((signed ?? []).map((s) => [s.path, s.signedUrl]));
  return files.flatMap((f) => {
    const url = byPath.get(f.path);
    return url ? [{ ...f, url }] : [];
  });
}

/** Audio files of the given lessons, keyed by the word in their name (RLS decides which lessons). */
export async function getWordAudio(lessonIds: readonly string[]): Promise<AudioMap> {
  if (lessonIds.length === 0) return {};
  const supabase = await createClient();
  const { data } = await supabase
    .from("lesson_files")
    .select("path, name")
    .in("lesson_id", lessonIds.slice(0, 200))
    .eq("kind", "audio")
    .limit(500)
    .returns<{ path: string; name: string }[]>();
  const files = data ?? [];
  if (files.length === 0) return {};
  const { data: signed, error } = await createAdminClient()
    .storage.from(MEDIA_BUCKET)
    .createSignedUrls(files.map((f) => f.path), SIGNED_URL_SECONDS);
  if (error) {
    console.error("signing word audio failed:", error.message);
    return {};
  }
  const byPath = new Map((signed ?? []).map((s) => [s.path, s.signedUrl]));
  const map: AudioMap = {};
  for (const f of files) {
    const url = byPath.get(f.path);
    const key = audioKey(f.name);
    if (url && key && !map[key]) map[key] = url;
  }
  return map;
}

export function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${bytes} B`;
}

/** YouTube / Vimeo links become embeds; other https links play in a <video>. */
export function videoEmbed(url: string): { kind: "iframe" | "video"; src: string } {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "");
    if (host === "youtube.com" || host === "m.youtube.com") {
      const id = u.searchParams.get("v");
      if (id) return { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0` };
    }
    if (host === "youtu.be") return { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(u.pathname.slice(1))}?rel=0` };
    if (host === "vimeo.com") return { kind: "iframe", src: `https://player.vimeo.com/video/${encodeURIComponent(u.pathname.split("/")[1] ?? "")}` };
    if (host === "player.vimeo.com" || host === "iframe.mediadelivery.net") return { kind: "iframe", src: u.toString() };
  } catch {
    // fall through
  }
  return { kind: "video", src: url };
}
