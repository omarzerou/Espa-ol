import "server-only";
import { createClient as createPlainClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import type { Locale } from "@/i18n/config";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "@/lib/supabase/env";

// Landing page texts edited in Admin > Site texts. Stored as overrides of the built-in
// dictionaries (path → text), cached and refreshed when the admin saves.

export const SITE_CONTENT_TAG = "site-content";

/** Paths that are technical, not text (writing direction, sticker names, ids, links). */
const TECHNICAL = /(^|\.)(dir|sticker|stickers|id|href|icon)(\.|$)/;
export function isEditablePath(path: string): boolean {
  return !TECHNICAL.test(path);
}

export async function getSiteOverrides(locale: Locale): Promise<Record<string, string>> {
  "use cache";
  cacheTag(SITE_CONTENT_TAG);
  cacheLife("hours");
  // Public data: a plain client without cookies, so the result can be cached for everyone.
  const supabase = createPlainClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false } });
  const { data, error } = await supabase.from("site_content").select("path, value").eq("locale", locale);
  if (error) {
    console.error("site content read failed:", error.code);
    return {};
  }
  return Object.fromEntries((data ?? []).map((r) => [r.path as string, r.value as string]));
}

/** Returns a copy of `dict` with each override written at its dotted path (only where a text exists). */
export function applyOverrides<T>(dict: T, overrides: Record<string, string>): T {
  const copy = structuredClone(dict) as Record<string, unknown>;
  for (const [path, value] of Object.entries(overrides)) {
    if (!value || !isEditablePath(path)) continue;
    const keys = path.split(".");
    let node: unknown = copy;
    for (const key of keys.slice(0, -1)) {
      node = node && typeof node === "object" ? (node as Record<string, unknown>)[key] : undefined;
    }
    const last = keys[keys.length - 1];
    if (node && typeof node === "object" && typeof (node as Record<string, unknown>)[last] === "string") {
      (node as Record<string, unknown>)[last] = value;
    }
  }
  return copy as T;
}

/** Every text of a dictionary as [path, value] pairs. */
export function flattenTexts(dict: unknown, prefix = ""): [string, string][] {
  if (typeof dict === "string") return [[prefix, dict]];
  if (!dict || typeof dict !== "object") return [];
  return Object.entries(dict as Record<string, unknown>).flatMap(([k, v]) => flattenTexts(v, prefix ? `${prefix}.${k}` : k));
}
