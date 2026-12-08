import Link from "next/link";
import { notFound } from "next/navigation";
import { Bilingual } from "@/components/admin/content/bilingual";
import { Badge, FormContext, PageHeader, StatusBanner } from "@/components/admin/ui";
import { BUTTON_GHOST, BUTTON_SMALL, CARD } from "@/components/ui/styles";
import { isLocale } from "@/i18n/config";
import { CONTENT_COPY } from "@/i18n/app/content-copy";
import { saveLevel } from "@/lib/content/actions";
import { listLevelsAdmin } from "@/lib/content/admin-queries";
import { pick } from "@/lib/content/types";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

export default async function ContentPage({ params, searchParams }: PageProps<"/[lang]/admin/content">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { status } = await searchParams;
  const copy = CONTENT_COPY[lang];
  const levels = await listLevelsAdmin(lang);
  const back = `/${lang}/admin/content`;
  const labels = { ar: copy.arabic, es: copy.spanish };

  return (
    <>
      <PageHeader title={copy.title}>
        <span className="flex flex-wrap gap-2">
          <Link href={`/${lang}/admin/content/media`} className={BUTTON_GHOST}>{copy.media}</Link>
          <Link href={`/${lang}/admin/site`} className={BUTTON_GHOST}>{copy.site}</Link>
        </span>
      </PageHeader>
      <p className="-mt-3 mb-5 max-w-2xl text-[14px] text-muted">{copy.intro}</p>
      <StatusBanner lang={lang} status={status} />

      <ul className="grid gap-4 md:grid-cols-2">
        {levels.map((level) => (
          <li key={level.code} className={CARD}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="flex items-center gap-2">
                  <span className="text-[24px] font-bold text-rose-900" dir="ltr">{level.code}</span>
                  <Badge tone={level.available ? "mint" : "gray"}>{level.available ? copy.visible : copy.hidden}</Badge>
                </p>
                <p className="mt-1 text-[14px] text-ink">{pick(level.title, lang)}</p>
                <p className="mt-1 text-[12.5px] text-subtle">
                  {level.lessons} {copy.lessons} · {level.published} {copy.published} · {level.units} {copy.units}
                </p>
              </div>
              <Link href={`/${lang}/admin/content/${level.code}`} className={BUTTON_SMALL}>{copy.open}</Link>
            </div>
            <details className="mt-4 border-t border-rose-100 pt-3">
              <summary className="cursor-pointer text-[13px] font-medium text-rose-700">{copy.edit}</summary>
              <form action={saveLevel} className="mt-3 space-y-3">
                <FormContext lang={lang} back={back} />
                <input type="hidden" name="code" value={level.code} />
                <label className="flex items-center gap-2 text-[14px] text-ink">
                  <input type="checkbox" name="available" defaultChecked={level.available} className="h-4 w-4 accent-rose-700" />
                  {copy.visible}
                </label>
                <Bilingual name="title" label={copy.levelTitle} value={level.title} labels={labels} />
                <Bilingual name="description" label={copy.levelDescription} value={level.description} labels={labels} multiline maxLength={1000} />
                <button type="submit" className={BUTTON_SMALL}>{copy.save}</button>
              </form>
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}
