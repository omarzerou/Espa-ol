import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, EmptyState, PageHeader, SectionTitle } from "@/components/admin/ui";
import { LiveClassForm } from "@/components/teacher/live-class-form";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { LocalTime } from "@/components/ui/local-time";
import { BUTTON_DANGER, CARD } from "@/components/ui/styles";
import { isLocale, type Locale } from "@/i18n/config";
import { TEACHER_COPY } from "@/i18n/app/teacher-copy";
import { createLiveClass, deleteLiveClass, updateLiveClass } from "@/lib/teacher/actions";
import { getPublicSettings } from "@/lib/public-settings";
import { getMyLiveClass, getMySchedule, requireTeacher, type TeacherLiveClass } from "@/lib/teacher/queries";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function TeacherLivePage({ params, searchParams }: PageProps<"/[lang]/teacher/live">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const copy = TEACHER_COPY[lang].live;
  const { status, edit } = await searchParams;
  const ctx = await requireTeacher(lang);
  const editId = typeof edit === "string" && UUID_RE.test(edit) ? edit : null;
  const [{ upcoming, past }, { liveMaxStudents: maxSeats }, editing] = await Promise.all([
    getMySchedule(ctx),
    getPublicSettings(),
    editId ? getMyLiveClass(ctx, editId) : Promise.resolve(null),
  ]);
  const base = `/${lang}/teacher/live`;

  return (
    <div className="w-full max-w-4xl">
      <PageHeader title={copy.title} />
      {status === "saved" ? <p role="status" className="mb-4 rounded-2xl bg-mint px-4 py-3 text-[14px] text-mint-ink">{copy.saved}</p> : null}
      {status === "error" ? <p role="alert" className="mb-4 rounded-2xl bg-rose-50 px-4 py-3 text-[14px] text-rose-800 ring-1 ring-rose-200">{copy.error}</p> : null}

      <section className={CARD} id="form">
        <SectionTitle>{editing ? copy.editing : copy.create}</SectionTitle>
        <LiveClassForm
          key={editing?.id ?? "new"}
          lang={lang}
          action={editing ? updateLiveClass : createLiveClass}
          maxSeats={maxSeats}
          initial={editing}
          cancelHref={editing ? base : undefined}
        />
      </section>

      <section className="mt-6">
        <SectionTitle>{copy.upcoming}</SectionTitle>
        {upcoming.length === 0 ? <EmptyState>{copy.empty}</EmptyState> : <ClassList lang={lang} classes={upcoming} editable />}
      </section>
      {past.length > 0 ? (
        <section className="mt-6">
          <SectionTitle>{copy.past}</SectionTitle>
          <ClassList lang={lang} classes={past} editable={false} />
        </section>
      ) : null}
    </div>
  );
}

function ClassList({ lang, classes, editable }: { lang: Locale; classes: TeacherLiveClass[]; editable: boolean }) {
  const copy = TEACHER_COPY[lang].live;
  return (
    <ul className="divide-y divide-rose-100 rounded-3xl bg-white text-[14px] ring-1 ring-rose-100">
      {classes.map((c) => (
        <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
          <span className="min-w-0">
            <span className="flex flex-wrap items-center gap-2 font-medium text-ink">
              {c.title} <span className="text-subtle" dir="ltr">· {c.level}</span>
              <Badge tone={c.only_my_students ? "rose" : "gray"}>{c.only_my_students ? copy.forMine : copy.forLevel}</Badge>
            </span>
            <span className="block text-[13px] text-muted">
              <LocalTime iso={c.starts_at} lang={lang} /> · {c.duration_min} min · {c.max_students}
            </span>
          </span>
          <span className="flex items-center gap-3">
            {c.meet_url ? <a href={c.meet_url} target="_blank" rel="noopener noreferrer" className="text-rose-700 hover:underline">{copy.open}</a> : null}
            {editable ? (
              <>
                <Link href={`/${lang}/teacher/live?edit=${c.id}#form`} className="text-rose-700 hover:underline">{copy.edit}</Link>
                <form action={deleteLiveClass}>
                  <input type="hidden" name="lang" value={lang} />
                  <input type="hidden" name="classId" value={c.id} />
                  <ConfirmButton message={copy.confirmDelete} className={BUTTON_DANGER}>{copy.delete}</ConfirmButton>
                </form>
              </>
            ) : null}
          </span>
        </li>
      ))}
    </ul>
  );
}
