import "server-only";
import { applyOverrides, getSiteOverrides } from "@/lib/site-content";
import type { Locale } from "./config";

const dictionaries = {
  ar: () => import("./dictionaries/ar.json").then((m) => m.default),
  es: () => import("./dictionaries/es.json").then((m) => m.default),
};

export type Dictionary = Awaited<ReturnType<(typeof dictionaries)["ar"]>>;

/** Built-in texts of the landing page, without the admin's edits. */
export function getDefaultDictionary(locale: Locale): Promise<Dictionary> {
  return dictionaries[locale]();
}

/** Landing texts with the edits made in Admin > Site texts applied. */
export async function getDictionary(locale: Locale): Promise<Dictionary> {
  const [dict, overrides] = await Promise.all([dictionaries[locale](), getSiteOverrides(locale)]);
  return applyOverrides(dict, overrides);
}
