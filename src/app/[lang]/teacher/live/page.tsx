import { notFound } from "next/navigation";
import { EmptyState, PageHeader, SectionTitle } from "@/components/admin/ui";
import { TzOffsetInput } from "@/components/teacher/tz-offset-input";
import { LocalTime } from "@/components/ui/local-time";
import { BUTTON_DANGER, BUTTON_SMALL, CARD, SELECT } from "@/components/ui/styles";
import { DEFAULT_DURATION_MIN, DEFAULT_GROUP_SIZE } from "@/config/live";
import { isLocale, type Locale } from "@/i18n/config";
import { TEACHER_COPY } from "@/i18n/app/teacher-copy";
import { LEVEL_CODES } from "@/lib/auth/types";
import { createLiveClass, deleteLiveClass } from "@/lib/teacher/actions";
import { getPublicSettings } from "@/lib/public-settings";
import { getMySchedule, requireTeacher, type TeacherLiveClass } from "@/lib/teacher/queries";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

export default async function TeacherLivePage({ params, searchParams }: PageProps<"/[lang]/teacher/live">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const copy = TEACHER_COPY[lang].live;
  const { status } = await searchParams;
  const ctx = await requireTeacher(lang);
  const [{ upcoming, past }, { liveMaxStudents: maxSeats }] = await Promise.all([getMySchedule(ctx), getPublicSettings()]);

  return (
    <>
      <PageHeader title={copy.title} />
      {status === "saved" ? <p role="status" className="mb-4 rounded-2xl bg-mint px-4 py-3 text-[14px] text-mint-ink">{copy.saved}</p> : null}
      {status === "error" ? <p role="alert" className="mb-4 rounded-2xl bg-rose-50 px-4 py-3 text-[14px] text-rose-800 ring-1 ring-rose-200">{copy.error}</p> : null}

      <section className={CARD}>
        <SectionTitle>{copy.create}</SectionTitle>
        <form action={createLiveClass} className="grid gap-3 sm:grid-cols-2">
          <input type="hidden" name="lang" value={lang} />
          <TzOffsetInput />
          <label className="text-[13px] text-muted sm:col-span-2">
            {copy.name}
            <input name="title" required maxLength={120} className={`${SELECT} mt-1.5`} />
          </label>
          <label className="text-[13px] text-muted">
            {copy.level}
            <select name="level" defaultValue="A1" className={`${SELECT} mt-1.5`} dir="ltr">
              {LEVEL_CODES.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </label>
          <label className="text-[13px] text-muted">
            {copy.startsAt}
            <input type="datetime-local" name="startsAt" required className={`${SELECT} mt-1.5`} />
          </label>
          <label className="text-[13px] text-muted">
            {copy.duration}
            <input type="number" name="duration" min={15} max={240} step={5} defaultValue={DEFAULT_DURATION_MIN} className={`${SELECT} mt-1.5`} />
          </label>
          <label className="text-[13px] text-muted">
            {copy.seats}
            <input type="number" name="seats" min={1} max={maxSeats} defaultValue={Math.min(DEFAULT_GROUP_SIZE, maxSeats)} className={`${SELECT} mt-1.5`} />
          </label>
          <label className="text-[13px] text-muted sm:col-span-2">
            {copy.meetUrl}
            <input type="url" name="meetUrl" dir="ltr" placeholder="https://meet.google.com/abc-defg-hij" className={`${SELECT} mt-1.5`} />
            <span className="mt-1.5 block text-[12.5px] text-subtle">{copy.meetHint}</span>
          </label>
          <div className="sm:col-span-2">
            <button type="submit" className={BUTTON_SMALL}>{copy.save}</button>
          </div>
        </form>
      </section>

      <section className="mt-6">
        <SectionTitle>{copy.upcoming}</SectionTitle>
        {upcoming.length === 0 ? <EmptyState>{copy.empty}</EmptyState> : <ClassList lang={lang} classes={upcoming} canDelete />}
      </section>
      {past.length > 0 ? (
        <section className="mt-6">
          <SectionTitle>{copy.past}</SectionTitle>
          <ClassList lang={lang} classes={past} canDelete={false} />
        </section>
      ) : null}
    </>
  );
}

function ClassList({ lang, classes, canDelete }: { lang: Locale; classes: TeacherLiveClass[]; canDelete: boolean }) {
  const copy = TEACHER_COPY[lang].live;
  return (
    <ul className="divide-y divide-rose-100 rounded-3xl bg-white text-[14px] ring-1 ring-rose-100">
      {classes.map((c) => (
        <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
          <span>
            <span className="block font-medium text-ink">{c.title} <span className="text-subtle" dir="ltr">· {c.level}</span></span>
            <span className="block text-[13px] text-muted">
              <LocalTime iso={c.starts_at} lang={lang} /> · {c.duration_min} min · {c.max_students}
            </span>
          </span>
          <span className="flex items-center gap-2">
            {c.meet_url ? <a href={c.meet_url} target="_blank" rel="noopener noreferrer" className="text-rose-700 hover:underline">{copy.open}</a> : null}
            {canDelete ? (
              <form action={deleteLiveClass}>
                <input type="hidden" name="lang" value={lang} />
                <input type="hidden" name="classId" value={c.id} />
                <button type="submit" className={BUTTON_DANGER}>{copy.delete}</button>
              </form>
            ) : null}
          </span>
        </li>
      ))}
    </ul>
  );
}
