import Link from "next/link";
import { notFound } from "next/navigation";
import { Bilingual } from "@/components/admin/content/bilingual";
import { Badge, EmptyState, FormContext, PageHeader, StatusBanner } from "@/components/admin/ui";
import { BUTTON_DANGER, BUTTON_GHOST, BUTTON_SMALL, CARD, SELECT } from "@/components/ui/styles";
import { isLocale, type Locale } from "@/i18n/config";
import { CONTENT_COPY, type ContentCopy } from "@/i18n/app/content-copy";
import { LEVEL_CODES } from "@/lib/auth/types";
import { createLesson, createUnit, deleteUnit, moveItem, updateUnit } from "@/lib/content/actions";
import { getLevelContent } from "@/lib/content/admin-queries";
import { pick, type LessonFull, type Unit } from "@/lib/content/types";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

export default async function LevelContentPage({ params, searchParams }: PageProps<"/[lang]/admin/content/[level]">) {
  const { lang, level: levelParam } = await params;
  const level = LEVEL_CODES.find((l) => l === levelParam);
  if (!isLocale(lang) || !level) notFound();
  const { status } = await searchParams;
  const copy = CONTENT_COPY[lang];
  const { units, lessons, fileCounts } = await getLevelContent(lang, level);
  const back = `/${lang}/admin/content/${level}`;
  const labels = { ar: copy.arabic, es: copy.spanish };

  const groups: { unit: Unit | null; lessons: LessonFull[] }[] = [
    ...units.map((unit) => ({ unit, lessons: lessons.filter((l) => l.unit_id === unit.id) })),
    { unit: null, lessons: lessons.filter((l) => !l.unit_id || !units.some((u) => u.id === l.unit_id)) },
  ];

  return (
    <>
      <Link href={`/${lang}/admin/content`} className="text-[13.5px] text-rose-700 hover:underline"><span aria-hidden="true" className="inline-block rtl:rotate-180">←</span> {copy.backToContent}</Link>
      <PageHeader title={`${copy.title} · ${level}`} />
      <StatusBanner lang={lang} status={status} />

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          {lessons.length === 0 ? <EmptyState>{copy.emptyLevel}</EmptyState> : null}
          {groups.map(({ unit, lessons: list }, gi) =>
            !unit && list.length === 0 ? null : (
              <section key={unit?.id ?? "none"} className={CARD}>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-[16px] font-semibold text-rose-900">{unit ? pick(unit.title, lang) : copy.noUnit}</h2>
                  {unit ? (
                    <span className="flex gap-1">
                      <MoveButtons lang={lang} back={back} id={unit.id} table="units" copy={copy} first={gi === 0} last={gi === units.length - 1} />
                    </span>
                  ) : null}
                </div>
                {list.length ? (
                  <ol className="divide-y divide-rose-100">
                    {list.map((lesson, i) => (
                      <LessonRowItem key={lesson.id} lang={lang} back={back} lesson={lesson} copy={copy} counts={fileCounts.get(lesson.id)} first={i === 0} last={i === list.length - 1} />
                    ))}
                  </ol>
                ) : (
                  <p className="text-[13.5px] text-subtle">{copy.emptyLevel}</p>
                )}
                {unit ? (
                  <details className="mt-3 border-t border-rose-100 pt-3">
                    <summary className="cursor-pointer text-[13px] font-medium text-rose-700">{copy.edit}</summary>
                    <form action={updateUnit} className="mt-3 space-y-3">
                      <FormContext lang={lang} back={back} />
                      <input type="hidden" name="id" value={unit.id} />
                      <Bilingual name="title" label={copy.lessonTitle} value={unit.title} labels={labels} />
                      <button type="submit" className={BUTTON_SMALL}>{copy.save}</button>
                    </form>
                    <form action={deleteUnit} className="mt-3">
                      <FormContext lang={lang} back={back} />
                      <input type="hidden" name="id" value={unit.id} />
                      <button type="submit" className={BUTTON_DANGER}>{copy.deleteUnit}</button>
                      <p className="mt-1 text-[12px] text-subtle">{copy.unitHint}</p>
                    </form>
                  </details>
                ) : null}
              </section>
            ),
          )}
        </div>

        <aside className="space-y-4">
          <form action={createLesson} className={`${CARD} space-y-3`}>
            <h2 className="text-[16px] font-semibold text-rose-900">{copy.newLesson}</h2>
            <FormContext lang={lang} back={back} />
            <input type="hidden" name="level" value={level} />
            <Bilingual name="title" label={copy.lessonTitle} labels={labels} required />
            {units.length ? (
              <label className="block text-[13px] text-muted">
                {copy.unit}
                <select name="unitId" defaultValue="" className={`${SELECT} mt-1.5`}>
                  <option value="">{copy.noUnit}</option>
                  {units.map((u) => <option key={u.id} value={u.id}>{pick(u.title, lang)}</option>)}
                </select>
              </label>
            ) : null}
            <button type="submit" className={BUTTON_SMALL}>{copy.addLesson}</button>
          </form>

          <form action={createUnit} className={`${CARD} space-y-3`}>
            <h2 className="text-[16px] font-semibold text-rose-900">{copy.newUnit}</h2>
            <FormContext lang={lang} back={back} />
            <input type="hidden" name="level" value={level} />
            <Bilingual name="title" label={copy.lessonTitle} labels={labels} required />
            <button type="submit" className={BUTTON_GHOST}>{copy.addUnit}</button>
          </form>
        </aside>
      </div>
    </>
  );
}

function MoveButtons({ lang, back, id, table, copy, first, last }: { lang: Locale; back: string; id: string; table: "units" | "lessons"; copy: ContentCopy; first: boolean; last: boolean }) {
  const button = (dir: "up" | "down", disabled: boolean) => (
    <form action={moveItem}>
      <FormContext lang={lang} back={back} />
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="table" value={table} />
      <input type="hidden" name="dir" value={dir} />
      <button type="submit" disabled={disabled} aria-label={dir === "up" ? copy.up : copy.down} title={dir === "up" ? copy.up : copy.down}
        className="flex h-8 w-8 items-center justify-center rounded-full text-rose-700 ring-1 ring-rose-200 hover:bg-rose-50 disabled:opacity-30">
        {dir === "up" ? "↑" : "↓"}
      </button>
    </form>
  );
  return (
    <>
      {button("up", first)}
      {button("down", last)}
    </>
  );
}

function LessonRowItem({ lang, back, lesson, copy, counts, first, last }: {
  lang: Locale; back: string; lesson: LessonFull; copy: ContentCopy; counts?: Record<string, number>; first: boolean; last: boolean;
}) {
  const media = Object.entries(counts ?? {}).map(([k, n]) => `${n} ${copy.kinds[k as keyof ContentCopy["kinds"]]}`);
  return (
    <li className="flex flex-wrap items-center gap-3 py-3">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-rose-50 text-[13px] font-semibold text-rose-700 tabular-nums">{lesson.sort}</span>
      <div className="min-w-0 flex-1">
        <Link href={`/${lang}/admin/content/lessons/${lesson.id}`} className="block truncate font-medium text-ink hover:underline">{pick(lesson.title, lang) || "—"}</Link>
        <p className="mt-0.5 flex flex-wrap gap-1.5 text-[12px] text-subtle">
          <Badge tone={lesson.published ? "mint" : "gray"}>{lesson.published ? copy.live : copy.draft}</Badge>
          {lesson.min_plan === "pro" ? <Badge tone="peach">{copy.proOnly}</Badge> : null}
          {lesson.video_kind !== "none" ? <span>🎬</span> : null}
          {lesson.vocab.length ? <span>{lesson.vocab.length} {copy.vocab.toLowerCase()}</span> : null}
          {lesson.exercises.length ? <span>· {lesson.exercises.length} {copy.exercises.toLowerCase()}</span> : null}
          {media.length ? <span>· {media.join(", ")}</span> : null}
        </p>
      </div>
      <span className="flex gap-1">
        <MoveButtons lang={lang} back={back} id={lesson.id} table="lessons" copy={copy} first={first} last={last} />
      </span>
      <Link href={`/${lang}/admin/content/lessons/${lesson.id}`} className={BUTTON_GHOST}>{copy.edit}</Link>
    </li>
  );
}
