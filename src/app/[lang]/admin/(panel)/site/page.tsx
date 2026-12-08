import { notFound } from "next/navigation";
import { PageHeader, StatusBanner } from "@/components/admin/ui";
import { BUTTON_SMALL, CARD, FIELD } from "@/components/ui/styles";
import { isLocale, LOCALES, type Locale } from "@/i18n/config";
import { CONTENT_COPY } from "@/i18n/app/content-copy";
import { requireSuperadmin } from "@/lib/auth/dal";
import { saveSiteTexts } from "@/lib/content/site-actions";
import { getSiteOverrides, isEditablePath } from "@/lib/site-content";
import { defaultSiteTexts } from "@/lib/site-sections";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

const LONG_TEXT = 90;

export default async function SiteTextsPage({ params, searchParams }: PageProps<"/[lang]/admin/site">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { status } = await searchParams;
  await requireSuperadmin(lang);
  const copy = CONTENT_COPY[lang];

  const data = Object.fromEntries(
    await Promise.all(
      LOCALES.map(async (l) => [l, { defaults: await defaultSiteTexts(l), overrides: await getSiteOverrides(l) }] as const),
    ),
  ) as Record<Locale, { defaults: Map<string, string>; overrides: Record<string, string> }>;

  const paths = [...new Set(LOCALES.flatMap((l) => [...data[l].defaults.keys()]))].filter(isEditablePath);
  const sections = [...new Set(paths.map((p) => p.split(".")[0]))];

  return (
    <>
      <PageHeader title={copy.site} />
      <p className="-mt-3 mb-5 max-w-2xl text-[14px] text-muted">{copy.siteIntro}</p>
      <StatusBanner lang={lang} status={status} />
      <nav className="mb-4 flex flex-wrap gap-2 text-[13px]">
        {sections.map((s) => (
          <a key={s} href={`#${s}`} className="rounded-full bg-white px-3 py-1.5 text-muted ring-1 ring-rose-100 hover:text-rose-800">{copy.siteSection[s] ?? s}</a>
        ))}
      </nav>
      <div className="space-y-4">
        {sections.map((section) => (
          <form key={section} id={section} action={saveSiteTexts} className={`${CARD} scroll-mt-20 space-y-4`}>
            <input type="hidden" name="lang" value={lang} />
            <input type="hidden" name="section" value={section} />
            <h2 className="text-[16px] font-semibold text-rose-900">{copy.siteSection[section] ?? section}</h2>
            {paths.filter((p) => p.split(".")[0] === section).map((path) => (
              <fieldset key={path} className="border-t border-rose-50 pt-3 first-of-type:border-0 first-of-type:pt-0">
                <legend className="font-mono text-[11.5px] text-subtle" dir="ltr">{path}</legend>
                <div className="mt-1 grid gap-3 md:grid-cols-2">
                  {(["es", "ar"] as const).map((l) => {
                    const original = data[l].defaults.get(path) ?? "";
                    const current = data[l].overrides[path] ?? original;
                    const props = {
                      name: `t__${l}__${path}`,
                      defaultValue: current,
                      dir: l === "ar" ? "rtl" : "ltr",
                      lang: l,
                      maxLength: 4000,
                      "aria-label": `${path} (${l === "ar" ? copy.arabic : copy.spanish})`,
                    } as const;
                    return (
                      <div key={l}>
                        {original.length > LONG_TEXT ? (
                          <textarea {...props} rows={3} className={`${FIELD} mt-0 h-auto py-2.5 text-[14px] leading-relaxed`} />
                        ) : (
                          <input {...props} className={`${FIELD} mt-0 h-11 text-[14px]`} />
                        )}
                        {data[l].overrides[path] ? (
                          <p className="mt-1 truncate text-[11.5px] text-subtle" dir={props.dir} title={original}>{copy.original}: {original}</p>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </fieldset>
            ))}
            <button type="submit" className={BUTTON_SMALL}>{copy.save}</button>
          </form>
        ))}
      </div>
    </>
  );
}
