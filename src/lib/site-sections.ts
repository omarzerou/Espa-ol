import "server-only";
import { STICKER_TYPE_COPY } from "@/components/heroes/sticker-type/copy";
import { VERSIONS_COPY } from "@/components/heroes/sticker-type/versions/copy";
import { CTA_COPY, FAQ_COPY } from "@/components/sections/faq/copy";
import { HOW_COPY } from "@/components/sections/how-it-works/copy";
import { LEVELS_COPY } from "@/components/sections/levels/copy";
import { PLANS_COPY } from "@/components/sections/plans/copy";
import type { Locale } from "@/i18n/config";
import { getDefaultDictionary } from "@/i18n/get-dictionary";
import { applyOverrides, flattenTexts, getSiteOverrides, isEditablePath } from "./site-content";

// Every block of the landing page whose texts the admin can edit. The key is the prefix of the
// paths stored in site_content ("sec_faq.items.0.answer").
export const SITE_SECTIONS = {
  sec_hero: STICKER_TYPE_COPY,
  sec_heroV: VERSIONS_COPY,
  sec_how: HOW_COPY,
  sec_levels: LEVELS_COPY,
  sec_plans: PLANS_COPY,
  sec_faq: FAQ_COPY,
  sec_cta: CTA_COPY,
} as const;
export type SiteSectionKey = keyof typeof SITE_SECTIONS;

/** A section's copy with the admin's edits applied. */
export async function sectionCopy<K extends SiteSectionKey>(key: K, lang: Locale): Promise<(typeof SITE_SECTIONS)[K][Locale]> {
  const overrides = await getSiteOverrides(lang);
  const prefix = `${key}.`;
  const mine = Object.fromEntries(
    Object.entries(overrides).filter(([path]) => path.startsWith(prefix)).map(([path, value]) => [path.slice(prefix.length), value]),
  );
  return applyOverrides(SITE_SECTIONS[key][lang], mine) as (typeof SITE_SECTIONS)[K][Locale];
}

/** Every editable built-in text of the landing page: dictionary + sections, as path → text. */
export async function defaultSiteTexts(lang: Locale): Promise<Map<string, string>> {
  const dict = flattenTexts(await getDefaultDictionary(lang));
  const sections = (Object.keys(SITE_SECTIONS) as SiteSectionKey[]).flatMap((key) => flattenTexts(SITE_SECTIONS[key][lang], key));
  return new Map([...dict, ...sections].filter(([path]) => isEditablePath(path)));
}
