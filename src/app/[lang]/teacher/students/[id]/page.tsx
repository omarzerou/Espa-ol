import Link from "next/link";
import { notFound } from "next/navigation";
import { AccessBadge, SectionTitle } from "@/components/admin/ui";
import { Avatar } from "@/components/account/avatar";
import { signedPhotoUrl } from "@/lib/account/photo";
import { AchievementsCard, fill } from "@/components/student/learn/dashboard-cards";
import { BUTTON_SMALL, CARD, FIELD } from "@/components/ui/styles";
import { WhatsappLink } from "@/components/ui/whatsapp-link";
import { isLocale } from "@/i18n/config";
import { ACCOUNT_COPY } from "@/i18n/app/account-copy";
import { STUDENT_COPY } from "@/i18n/app/student-copy";
import { TEACHER_COPY } from "@/i18n/app/teacher-copy";
import type { AuthContext } from "@/lib/auth/dal";
import { formatDate } from "@/lib/format";
import { lessonTitle } from "@/lib/student/queries";
import { saveTeacherNote } from "@/lib/teacher/actions";
import { getMyStudent, requireTeacher } from "@/lib/teacher/queries";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function loadStudent(ctx: AuthContext, id: string) {
  return getMyStudent(ctx, id, new Date());
}

export default async function TeacherStudentPage({ params, searchParams }: PageProps<"/[lang]/teacher/students/[id]">) {
  const { lang, id } = await params;
  if (!isLocale(lang) || !UUID_RE.test(id)) notFound();
  const { status } = await searchParams;
  const copy = TEACHER_COPY[lang].detail;
  const student = STUDENT_COPY[lang];
  const ctx = await requireTeacher(lang);
  const detail = await loadStudent(ctx, id);
  if (!detail) notFound();

  const { student: s, access, lessons, engagement, note } = detail;
  const name = s.full_name || s.email;
  // RLS already limited this profile to her own students, so the photo may be signed.
  const photo = await signedPhotoUrl(s.photo_path);
  const done = lessons.filter((l) => l.done).length;
  const stats = [
    { value: engagement.streak, label: copy.streak },
    { value: engagement.totalXp, label: copy.xp },
    { value: `${engagement.activeThisWeek}/7`, label: copy.week },
  ];

  return (
    <div className="w-full max-w-4xl">
      <Link href={`/${lang}/teacher/students`} className="text-[13.5px] text-rose-700 hover:underline">
        <span aria-hidden="true" className="inline-block rtl:rotate-180">←</span> {copy.back}
      </Link>

      <header className="mt-3 mb-6 flex flex-wrap items-center gap-4">
        <Avatar name={name} photo={photo} size={64} ring />
        <div className="min-w-0 flex-1">
          <h1 className="text-[24px] font-semibold text-ink">{name}</h1>
          <p className="flex flex-wrap items-center gap-2 text-[13.5px] text-muted">
            <span dir="ltr">{s.level}</span>
            <AccessBadge lang={lang} access={access} />
            {access.expiresAt ? <span>{ACCOUNT_COPY[lang].validUntil} {formatDate(access.expiresAt, lang)}</span> : null}
          </p>
          <p className="text-[13px] text-subtle" dir="ltr">{s.email}</p>
        </div>
        {s.phone ? (
          <WhatsappLink phone={s.phone} label={copy.writeWhatsapp} message={fill(copy.hello, { name: s.full_name || "" })} showLabel />
        ) : (
          <p className="text-[13px] text-subtle">{copy.noPhone}</p>
        )}
      </header>

      <div className="grid grid-cols-3 gap-3">
        {stats.map((st) => (
          <div key={st.label} className="rounded-3xl bg-white p-4 text-center ring-1 ring-rose-100">
            <p className="text-[24px] font-bold text-rose-900 tabular-nums">{st.value}</p>
            <p className="text-[12.5px] text-muted">{st.label}</p>
          </div>
        ))}
      </div>

      <section className={`${CARD} mt-4`}>
        <SectionTitle>{copy.progress}</SectionTitle>
        <p className="text-[13.5px] text-muted">{fill(copy.lessonsOf, { done, total: lessons.length })}</p>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-rose-50" role="progressbar" aria-valuemin={0} aria-valuemax={lessons.length} aria-valuenow={done}>
          <div className="h-full rounded-full bg-rose-500" style={{ width: `${lessons.length ? (done / lessons.length) * 100 : 0}%` }} />
        </div>
        <ol className="mt-4 grid gap-1.5 sm:grid-cols-2">
          {lessons.map((l) => (
            <li key={l.id} className="flex items-center gap-2 text-[13.5px]">
              <span aria-hidden="true" className={`flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] ${l.done ? "bg-mint text-mint-ink" : "bg-surface text-subtle"}`}>
                {l.done ? "✓" : l.sort}
              </span>
              <span className={l.done ? "text-ink" : "text-subtle"}>{lessonTitle(l, lang)}</span>
              <span className="sr-only">{l.done ? student.lessons.done : student.lessons.locked}</span>
            </li>
          ))}
        </ol>
      </section>

      <div className="mt-4">
        <AchievementsCard copy={student.home} names={student.achievements} engagement={engagement} />
      </div>

      <section className={`${CARD} mt-4`} id="note">
        <SectionTitle>{copy.note}</SectionTitle>
        <p className="-mt-2 mb-3 text-[12.5px] text-subtle">{copy.noteHint}</p>
        {status === "saved" ? <p role="status" className="mb-3 rounded-2xl bg-mint px-4 py-2.5 text-[13.5px] text-mint-ink">{copy.saved}</p> : null}
        {status === "error" ? <p role="alert" className="mb-3 rounded-2xl bg-rose-50 px-4 py-2.5 text-[13.5px] text-rose-800">{copy.error}</p> : null}
        <form action={saveTeacherNote} className="space-y-3">
          <input type="hidden" name="lang" value={lang} />
          <input type="hidden" name="studentId" value={s.id} />
          <textarea name="note" defaultValue={note} maxLength={4000} rows={6} className={`${FIELD} min-h-32`} />
          <button type="submit" className={BUTTON_SMALL}>{copy.saveNote}</button>
        </form>
      </section>
    </div>
  );
}
