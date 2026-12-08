"use server";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { DEFAULT_LOCALE, isLocale, LOCALES, type Locale } from "@/i18n/config";
import { requireSuperadmin } from "@/lib/auth/dal";
import { logActivity } from "@/lib/auth/security";
import { createClient } from "@/lib/supabase/server";
import { isEditablePath, SITE_CONTENT_TAG } from "@/lib/site-content";
import { defaultSiteTexts } from "@/lib/site-sections";

const MAX_VALUE = 4000;
/** Form fields are named t__<locale>__<path> (see the Admin > Site texts page). */
const FIELD_PREFIX = "t__";

// Saves the texts of one section of the landing page. A field left empty, or equal to the
// built-in text, removes the override so the original text comes back.
export async function saveSiteTexts(formData: FormData): Promise<void> {
  const raw = String(formData.get("lang") ?? "");
  const lang: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const ctx = await requireSuperadmin(lang);
  const section = String(formData.get("section") ?? "").replace(/[^A-Za-z0-9_]/g, "");

  const supabase = await createClient();
  const upserts: { locale: Locale; path: string; value: string; updated_by: string; updated_at: string }[] = [];
  const deletes: { locale: Locale; path: string }[] = [];
  const now = new Date().toISOString();

  for (const locale of LOCALES) {
    const defaults = await defaultSiteTexts(locale);
    for (const [name, value] of formData.entries()) {
      if (typeof value !== "string" || !name.startsWith(`${FIELD_PREFIX}${locale}__`)) continue;
      const path = name.slice(`${FIELD_PREFIX}${locale}__`.length);
      if (!defaults.has(path) || !isEditablePath(path) || !path.startsWith(`${section}.`)) continue;
      const text = value.trim().slice(0, MAX_VALUE);
      if (!text || text === defaults.get(path)) deletes.push({ locale, path });
      else upserts.push({ locale, path, value: text, updated_by: ctx.userId, updated_at: now });
    }
  }

  let ok = true;
  if (upserts.length) {
    const { error } = await supabase.from("site_content").upsert(upserts);
    ok = ok && !error;
  }
  for (const d of deletes) {
    const { error } = await supabase.from("site_content").delete().eq("locale", d.locale).eq("path", d.path);
    ok = ok && !error;
  }
  await logActivity({ action: "admin_site_texts_saved", userId: ctx.userId, email: ctx.email, meta: { section, changed: upserts.length } });
  updateTag(SITE_CONTENT_TAG);
  revalidatePath(`/${lang}`, "layout");
  redirect(`/${lang}/admin/site?status=${ok ? "saved" : "error"}#${section}`);
}
