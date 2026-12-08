"use server";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/i18n/config";
import { requireSuperadmin } from "@/lib/auth/dal";
import { logActivity } from "@/lib/auth/security";
import { LEVEL_CODES, PLANS } from "@/lib/auth/types";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { parseChoose, parseFill, parseOrder, parseVocab } from "./format";
import { ALLOWED_MIME, FILE_KINDS, MAX_UPLOAD_BYTES, MEDIA_BUCKET, VIDEO_KINDS, type FileKind } from "./types";

// Content manager mutations. Superadmin + MFA is checked on every call, RLS checks again,
// and each change goes to the security log.

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_TITLE = 200;
const MAX_TEXT = 20000;

function str(formData: FormData, name: string, max = MAX_TITLE): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function oneOf<T extends string>(value: string, allowed: readonly T[]): T | null {
  return (allowed as readonly string[]).includes(value) ? (value as T) : null;
}

function i18n(formData: FormData, name: string, max = MAX_TITLE) {
  return { ar: str(formData, `${name}_ar`, max), es: str(formData, `${name}_es`, max) };
}

async function begin(formData: FormData) {
  const raw = str(formData, "lang");
  const lang: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const ctx = await requireSuperadmin(lang);
  const back = str(formData, "back", 400);
  const returnTo = back.startsWith(`/${lang}/admin`) && !back.includes("//") ? back : `/${lang}/admin/content`;
  return { lang, ctx, returnTo, supabase: await createClient() };
}

function finish(lang: Locale, returnTo: string, ok: boolean, hash = ""): never {
  revalidatePath(`/${lang}/admin`, "layout");
  revalidatePath(`/${lang}/app`, "layout");
  const [path] = returnTo.split(/[?#]/);
  redirect(`${path}?status=${ok ? "saved" : "error"}${hash}`);
}

type Begin = Awaited<ReturnType<typeof begin>>;
async function log(b: Begin, action: string, meta: Record<string, unknown>) {
  await logActivity({ action, userId: b.ctx.userId, email: b.ctx.email, meta });
}

// ───────────── Levels ─────────────
export async function saveLevel(formData: FormData) {
  const b = await begin(formData);
  const code = oneOf(str(formData, "code"), LEVEL_CODES);
  if (!code) finish(b.lang, b.returnTo, false);
  const { error } = await b.supabase
    .from("levels")
    .update({
      available: formData.get("available") === "on",
      title: i18n(formData, "title"),
      description: i18n(formData, "description", 1000),
    })
    .eq("code", code);
  await log(b, "content_level_saved", { code });
  finish(b.lang, b.returnTo, !error);
}

// ───────────── Units ─────────────
export async function createUnit(formData: FormData) {
  const b = await begin(formData);
  const level = oneOf(str(formData, "level"), LEVEL_CODES);
  const title = i18n(formData, "title");
  if (!level || (!title.ar && !title.es)) finish(b.lang, b.returnTo, false);
  const { data: last } = await b.supabase.from("units").select("sort").eq("level", level).order("sort", { ascending: false }).limit(1).maybeSingle();
  const { error } = await b.supabase.from("units").insert({ level, title, sort: (last?.sort ?? 0) + 1 });
  await log(b, "content_unit_created", { level });
  finish(b.lang, b.returnTo, !error);
}

export async function updateUnit(formData: FormData) {
  const b = await begin(formData);
  const id = str(formData, "id");
  if (!UUID_RE.test(id)) finish(b.lang, b.returnTo, false);
  const { error } = await b.supabase.from("units").update({ title: i18n(formData, "title") }).eq("id", id);
  await log(b, "content_unit_saved", { id });
  finish(b.lang, b.returnTo, !error);
}

export async function deleteUnit(formData: FormData) {
  const b = await begin(formData);
  const id = str(formData, "id");
  if (!UUID_RE.test(id)) finish(b.lang, b.returnTo, false);
  // Lessons stay; they just leave the unit (on delete set null).
  const { error } = await b.supabase.from("units").delete().eq("id", id);
  await log(b, "content_unit_deleted", { id });
  finish(b.lang, b.returnTo, !error);
}

/** Swaps the sort value with the neighbour above or below (units or lessons of the same level). */
async function swapSort(b: Begin, table: "units" | "lessons", id: string, dir: "up" | "down"): Promise<boolean> {
  const { data: row } = await b.supabase.from(table).select("id, level, sort").eq("id", id).maybeSingle();
  if (!row) return false;
  const query = b.supabase.from(table).select("id, sort").eq("level", row.level);
  const { data: other } = await (dir === "up"
    ? query.lt("sort", row.sort).order("sort", { ascending: false })
    : query.gt("sort", row.sort).order("sort", { ascending: true })
  ).limit(1).maybeSingle();
  if (!other) return true;
  const a = await b.supabase.from(table).update({ sort: other.sort }).eq("id", row.id);
  const c = await b.supabase.from(table).update({ sort: row.sort }).eq("id", other.id);
  return !a.error && !c.error;
}

export async function moveItem(formData: FormData) {
  const b = await begin(formData);
  const id = str(formData, "id");
  const table = oneOf(str(formData, "table"), ["units", "lessons"] as const);
  const dir = oneOf(str(formData, "dir"), ["up", "down"] as const);
  if (!UUID_RE.test(id) || !table || !dir) finish(b.lang, b.returnTo, false);
  const ok = await swapSort(b, table, id, dir);
  finish(b.lang, b.returnTo, ok);
}

// ───────────── Lessons ─────────────
export async function createLesson(formData: FormData) {
  const b = await begin(formData);
  const level = oneOf(str(formData, "level"), LEVEL_CODES);
  const unitRaw = str(formData, "unitId");
  const title = i18n(formData, "title");
  if (!level || (!title.ar && !title.es)) finish(b.lang, b.returnTo, false);
  const { data: last } = await b.supabase.from("lessons").select("sort").eq("level", level).order("sort", { ascending: false }).limit(1).maybeSingle();
  const { data, error } = await b.supabase
    .from("lessons")
    .insert({ level, title, unit_id: UUID_RE.test(unitRaw) ? unitRaw : null, sort: (last?.sort ?? 0) + 1, published: false })
    .select("id")
    .single();
  await log(b, "content_lesson_created", { level, id: data?.id });
  if (error || !data) finish(b.lang, b.returnTo, false);
  revalidatePath(`/${b.lang}/admin`, "layout");
  redirect(`/${b.lang}/admin/content/lessons/${data.id}?status=saved`);
}

export async function saveLessonMeta(formData: FormData) {
  const b = await begin(formData);
  const id = str(formData, "id");
  const unitRaw = str(formData, "unitId");
  const minPlan = oneOf(str(formData, "minPlan"), PLANS);
  if (!UUID_RE.test(id) || !minPlan) finish(b.lang, b.returnTo, false);
  const { error } = await b.supabase
    .from("lessons")
    .update({
      title: i18n(formData, "title"),
      description: i18n(formData, "description", 2000),
      unit_id: UUID_RE.test(unitRaw) ? unitRaw : null,
      published: formData.get("published") === "on",
      min_plan: minPlan,
    })
    .eq("id", id);
  await log(b, "content_lesson_saved", { id, part: "meta" });
  finish(b.lang, b.returnTo, !error, "#meta");
}

function safeVideoUrl(raw: string): string | null {
  try {
    const url = new URL(raw);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export async function saveLessonVideo(formData: FormData) {
  const b = await begin(formData);
  const id = str(formData, "id");
  const kind = oneOf(str(formData, "videoKind"), VIDEO_KINDS);
  const url = str(formData, "videoUrl", 1000);
  if (!UUID_RE.test(id) || !kind) finish(b.lang, b.returnTo, false);
  const videoUrl = kind === "url" ? safeVideoUrl(url) : null;
  if (kind === "url" && !videoUrl) finish(b.lang, b.returnTo, false, "#video");
  const { error } = await b.supabase.from("lessons").update({ video_kind: kind, video_url: videoUrl }).eq("id", id);
  await log(b, "content_lesson_saved", { id, part: "video", kind });
  finish(b.lang, b.returnTo, !error, "#video");
}

export async function saveLessonBody(formData: FormData) {
  const b = await begin(formData);
  const id = str(formData, "id");
  if (!UUID_RE.test(id)) finish(b.lang, b.returnTo, false);
  const { error } = await b.supabase.from("lessons").update({ body: i18n(formData, "body", MAX_TEXT) }).eq("id", id);
  await log(b, "content_lesson_saved", { id, part: "body" });
  finish(b.lang, b.returnTo, !error, "#reading");
}

export async function saveLessonVocab(formData: FormData) {
  const b = await begin(formData);
  const id = str(formData, "id");
  if (!UUID_RE.test(id)) finish(b.lang, b.returnTo, false);
  const vocab = parseVocab(str(formData, "vocab", MAX_TEXT));
  const { error } = await b.supabase.from("lessons").update({ vocab }).eq("id", id);
  await log(b, "content_lesson_saved", { id, part: "vocab", items: vocab.length });
  finish(b.lang, b.returnTo, !error, "#vocab");
}

export async function saveLessonExercises(formData: FormData) {
  const b = await begin(formData);
  const id = str(formData, "id");
  if (!UUID_RE.test(id)) finish(b.lang, b.returnTo, false);
  const exercises = [
    ...parseChoose(str(formData, "choose", MAX_TEXT)),
    ...parseOrder(str(formData, "order", MAX_TEXT)),
    ...parseFill(str(formData, "fill", MAX_TEXT)),
  ];
  const { error } = await b.supabase.from("lessons").update({ exercises }).eq("id", id);
  await log(b, "content_lesson_saved", { id, part: "exercises", items: exercises.length });
  finish(b.lang, b.returnTo, !error, "#exercises");
}

export async function deleteLesson(formData: FormData) {
  const b = await begin(formData);
  const id = str(formData, "id");
  if (!UUID_RE.test(id) || str(formData, "confirm") !== "DELETE") finish(b.lang, b.returnTo, false);
  const { data: lesson } = await b.supabase.from("lessons").select("level").eq("id", id).maybeSingle();
  const { data: files } = await b.supabase.from("lesson_files").select("path").eq("lesson_id", id);
  if (files?.length) await createAdminClient().storage.from(MEDIA_BUCKET).remove(files.map((f) => f.path));
  const { error } = await b.supabase.from("lessons").delete().eq("id", id);
  await log(b, "content_lesson_deleted", { id, files: files?.length ?? 0 });
  if (error) finish(b.lang, b.returnTo, false);
  revalidatePath(`/${b.lang}/admin`, "layout");
  redirect(`/${b.lang}/admin/content/${lesson?.level ?? "A1"}?status=saved`);
}

// ───────────── Files ─────────────
export interface UploadTicket {
  ok: boolean;
  error?: "type" | "size" | "denied";
  path?: string;
  token?: string;
}

function safeFileName(name: string): string {
  const cleaned = name.normalize("NFKD").replace(/[^\w.-]+/g, "-").replace(/-+/g, "-").slice(-80);
  return cleaned || "file";
}

/** Step 1 of an upload: checks type and size, then returns a one-time signed upload URL token. */
export async function createUploadTicket(lang: Locale, lessonId: string, kind: FileKind, name: string, size: number, mime: string): Promise<UploadTicket> {
  await requireSuperadmin(isLocale(lang) ? lang : DEFAULT_LOCALE);
  if (!UUID_RE.test(lessonId) || !FILE_KINDS.includes(kind)) return { ok: false, error: "denied" };
  if (!ALLOWED_MIME[kind].includes(mime)) return { ok: false, error: "type" };
  if (!Number.isFinite(size) || size <= 0 || size > MAX_UPLOAD_BYTES) return { ok: false, error: "size" };
  const path = `${lessonId}/${kind}/${randomUUID()}-${safeFileName(name)}`;
  const { data, error } = await createAdminClient().storage.from(MEDIA_BUCKET).createSignedUploadUrl(path);
  if (error || !data) return { ok: false, error: "denied" };
  return { ok: true, path: data.path, token: data.token };
}

/** Step 2: after the browser uploaded the bytes, records the file on the lesson. */
export async function registerUpload(lang: Locale, lessonId: string, kind: FileKind, path: string, name: string): Promise<boolean> {
  const safeLang = isLocale(lang) ? lang : DEFAULT_LOCALE;
  const ctx = await requireSuperadmin(safeLang);
  if (!UUID_RE.test(lessonId) || !FILE_KINDS.includes(kind) || !path.startsWith(`${lessonId}/${kind}/`)) return false;

  const admin = createAdminClient();
  const folder = path.slice(0, path.lastIndexOf("/"));
  const file = path.slice(path.lastIndexOf("/") + 1);
  const { data: listed } = await admin.storage.from(MEDIA_BUCKET).list(folder, { search: file });
  const object = listed?.find((o) => o.name === file);
  if (!object) return false;
  const size = Number(object.metadata?.size ?? 0);
  const mime = String(object.metadata?.mimetype ?? "");
  if (!ALLOWED_MIME[kind].includes(mime) || size > MAX_UPLOAD_BYTES) {
    await admin.storage.from(MEDIA_BUCKET).remove([path]);
    return false;
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("lesson_files")
    .insert({ lesson_id: lessonId, kind, path, name: name.slice(0, 200), size_bytes: size, mime });
  if (!error && kind === "video") {
    await supabase.from("lessons").update({ video_kind: "upload" }).eq("id", lessonId);
  }
  await logActivity({ action: "content_file_uploaded", userId: ctx.userId, email: ctx.email, meta: { lessonId, kind, size } });
  revalidatePath(`/${safeLang}/admin`, "layout");
  revalidatePath(`/${safeLang}/app`, "layout");
  return !error;
}

export async function deleteFile(formData: FormData) {
  const b = await begin(formData);
  const id = str(formData, "fileId");
  if (!UUID_RE.test(id)) finish(b.lang, b.returnTo, false);
  const { data: file } = await b.supabase.from("lesson_files").select("path, lesson_id, kind").eq("id", id).maybeSingle();
  if (!file) finish(b.lang, b.returnTo, false);
  await createAdminClient().storage.from(MEDIA_BUCKET).remove([file.path]);
  const { error } = await b.supabase.from("lesson_files").delete().eq("id", id);
  if (!error && file.kind === "video") {
    const { count } = await b.supabase.from("lesson_files").select("id", { count: "exact", head: true }).eq("lesson_id", file.lesson_id).eq("kind", "video");
    if (!count) await b.supabase.from("lessons").update({ video_kind: "none" }).eq("id", file.lesson_id).eq("video_kind", "upload");
  }
  await log(b, "content_file_deleted", { id, lessonId: file.lesson_id });
  finish(b.lang, b.returnTo, !error, "#files");
}
