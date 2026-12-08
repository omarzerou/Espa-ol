import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, EmptyState, FormContext, PageHeader, SectionTitle, StatusBanner } from "@/components/admin/ui";
import { LiveClassForm } from "@/components/teacher/live-class-form";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { LocalTime } from "@/components/ui/local-time";
import { BUTTON_DANGER, CARD } from "@/components/ui/styles";
import { isLocale, type Locale } from "@/i18n/config";
import { ADMIN_COPY } from "@/i18n/app/admin-copy";
import { TEACHER_COPY } from "@/i18n/app/teacher-copy";
import { deleteLiveClassAdmin, saveLiveClassAdmin } from "@/lib/admin/actions";
import { listLiveClasses, listPeople, type LiveClassRow } from "@/lib/admin/queries";
import { getPublicSettings } from "@/lib/public-settings";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

function splitClasses(classes: LiveClassRow[]) {
  const now = Date.now();
  const isOver = (c: LiveClassRow) => Date.parse(c.starts_at) + c.duration_min * 60_000 < now;
  return { upcoming: classes.filter((c) => !isOver(c)).reverse(), past: classes.filter(isOver) };
}

export default async function AdminLivePage({ params, searchParams }: PageProps<"/[lang]/admin/live">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const copy = ADMIN_COPY[lang].live;
  const { status, edit } = await searchParams;
  const [classes, people, settings] = await Promise.all([listLiveClasses(lang), listPeople(lang), getPublicSettings()]);
  const teachers = people.filter((p) => p.role === "teacher").map((p) => ({ id: p.id, name: p.full_name || p.email }));
  const nameOf = new Map(teachers.map((t) => [t.id, t.name]));
  const editing = typeof edit === "string" ? classes.find((c) => c.id === edit) ?? null : null;
  const { upcoming, past } = splitClasses(classes);
  const back = `/${lang}/admin/live`;

  return (
    <>
      <PageHeader title={copy.title} />
      <StatusBanner lang={lang} status={status} />

      <section className={CARD} id="form">
        <SectionTitle>{editing ? copy.editing : copy.create}</SectionTitle>
        {teachers.length === 0 ? (
          <p className="text-[14px] text-subtle">{copy.noTeachers}</p>
        ) : (
          <LiveClassForm
            key={editing?.id ?? "new"}
            lang={lang}
            action={saveLiveClassAdmin}
            maxSeats={settings.liveMaxStudents}
            initial={editing}
            teachers={teachers}
            cancelHref={editing ? back : undefined}
            hidden={{ back }}
          />
        )}
      </section>

      <section className="mt-6">
        <SectionTitle>{copy.upcoming}</SectionTitle>
        {upcoming.length === 0 ? <EmptyState>{copy.empty}</EmptyState> : <ClassList lang={lang} classes={upcoming} nameOf={nameOf} editable />}
      </section>
      {past.length > 0 ? (
        <section className="mt-6">
          <SectionTitle>{copy.past}</SectionTitle>
          <ClassList lang={lang} classes={past} nameOf={nameOf} editable={false} />
        </section>
      ) : null}
    </>
  );
}

function ClassList({ lang, classes, nameOf, editable }: { lang: Locale; classes: LiveClassRow[]; nameOf: Map<string, string>; editable: boolean }) {
  const copy = ADMIN_COPY[lang].live;
  const teacherCopy = TEACHER_COPY[lang].live;
  const back = `/${lang}/admin/live`;
  return (
    <ul className="divide-y divide-rose-100 rounded-3xl bg-white text-[14px] ring-1 ring-rose-100">
      {classes.map((c) => (
        <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
          <span className="min-w-0">
            <span className="flex flex-wrap items-center gap-2 font-medium text-ink">
              {c.title} <span className="text-subtle" dir="ltr">· {c.level}</span>
              <Badge tone={c.only_my_students ? "rose" : "gray"}>{c.only_my_students ? teacherCopy.forMine : teacherCopy.forLevel}</Badge>
            </span>
            <span className="block text-[13px] text-muted">
              {nameOf.get(c.teacher_id) ?? "—"} · <LocalTime iso={c.starts_at} lang={lang} /> · {c.duration_min} {copy.duration} · {c.max_students} {copy.group}
            </span>
          </span>
          <span className="flex items-center gap-3">
            {c.meet_url ? <a href={c.meet_url} target="_blank" rel="noopener noreferrer" className="text-rose-700 hover:underline">{copy.link}</a> : null}
            {editable ? <Link href={`${back}?edit=${c.id}#form`} className="text-rose-700 hover:underline">{copy.edit}</Link> : null}
            <form action={deleteLiveClassAdmin}>
              <FormContext lang={lang} back={back} />
              <input type="hidden" name="classId" value={c.id} />
              <ConfirmButton message={copy.confirmDelete} className={BUTTON_DANGER}>{copy.delete}</ConfirmButton>
            </form>
          </span>
        </li>
      ))}
    </ul>
  );
}
