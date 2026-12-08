import Link from "next/link";
import { notFound } from "next/navigation";
import { AccessBadge, EmptyState, PageHeader } from "@/components/admin/ui";
import { LocalTime } from "@/components/ui/local-time";
import { BUTTON_SMALL } from "@/components/ui/styles";
import { WhatsappLink } from "@/components/ui/whatsapp-link";
import { isLocale, type Locale } from "@/i18n/config";
import { TEACHER_COPY } from "@/i18n/app/teacher-copy";
import { plural } from "@/i18n/plural";
import type { AuthContext } from "@/lib/auth/dal";
import { formatDate } from "@/lib/format";
import { schoolDay } from "@/lib/student/engagement";
import { getMySchedule, listMyStudents, requireTeacher, type TeacherLiveClass } from "@/lib/teacher/queries";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

async function loadHome(ctx: AuthContext) {
  const [students, schedule] = await Promise.all([listMyStudents(ctx), getMySchedule(ctx)]);
  return { students, next: schedule.upcoming[0] ?? null, today: schoolDay(new Date()) };
}

export default async function TeacherStudentsPage({ params }: PageProps<"/[lang]/teacher">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const copy = TEACHER_COPY[lang].students;
  const ctx = await requireTeacher(lang);
  const { students, next, today } = await loadHome(ctx);

  return (
    <>
      <NextClassCard lang={lang} next={next} />
      <PageHeader title={copy.title}>
        {students.length > 0 ? <span className="text-[13.5px] text-subtle">{plural(lang, students.length, copy.count)}</span> : null}
      </PageHeader>
      {students.length === 0 ? (
        <EmptyState>{copy.empty}</EmptyState>
      ) : (
        <ul className="divide-y divide-rose-100 rounded-3xl bg-white ring-1 ring-rose-100">
          {students.map((s) => (
            <li key={s.id} className="flex items-center gap-3 px-5 py-4 hover:bg-rose-50/40">
              <Link href={`/${lang}/teacher/students/${s.id}`} className="grid min-w-0 flex-1 gap-1.5 md:grid-cols-[1.6fr_1fr_1fr] md:items-center md:gap-4">
                <span className="min-w-0">
                  <span className="block truncate font-medium text-ink">{s.full_name || "—"}</span>
                  <span className="block truncate text-[13px] text-subtle" dir="ltr">{s.email}</span>
                </span>
                <span className="flex items-center gap-2 text-[13px] text-muted">
                  <span dir="ltr">{s.level}</span>
                  <AccessBadge lang={lang} access={s.access} />
                </span>
                <span className="text-[13px] text-muted">
                  <span className="font-semibold text-rose-900 tabular-nums">{s.lessonsDone}</span> {copy.lessons}
                  <span className="block text-[12.5px] text-subtle">
                    {copy.lastActive}: {s.lastActiveDay === null ? copy.never : s.lastActiveDay === today ? copy.today : formatDate(`${s.lastActiveDay}T12:00:00Z`, lang)}
                  </span>
                </span>
              </Link>
              <WhatsappLink phone={s.phone} label={copy.whatsapp} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function NextClassCard({ lang, next }: { lang: Locale; next: TeacherLiveClass | null }) {
  const copy = TEACHER_COPY[lang].students;
  return (
    <section className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-br from-rose-50 to-peach/40 p-5 ring-1 ring-rose-100 md:p-6">
      <div className="min-w-0">
        <p className="text-[12.5px] font-semibold tracking-wide text-rose-700 uppercase">{copy.nextClass}</p>
        {next ? (
          <>
            <p className="mt-1 text-[18px] font-semibold text-ink">{next.title} <span className="text-subtle" dir="ltr">· {next.level}</span></p>
            <p className="text-[13.5px] text-muted"><LocalTime iso={next.starts_at} lang={lang} /> · {next.duration_min} min</p>
          </>
        ) : (
          <p className="mt-1 text-[14px] text-muted">{copy.noNextClass}</p>
        )}
      </div>
      {next?.meet_url ? (
        <a href={next.meet_url} target="_blank" rel="noopener noreferrer" className={BUTTON_SMALL}>{copy.join}</a>
      ) : (
        <Link href={`/${lang}/teacher/live${next ? `?edit=${next.id}#form` : ""}`} className={BUTTON_SMALL}>{next ? TEACHER_COPY[lang].live.edit : copy.planClass}</Link>
      )}
    </section>
  );
}
