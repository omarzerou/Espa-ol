import { notFound } from "next/navigation";
import { AccessBadge, EmptyState, PageHeader } from "@/components/admin/ui";
import { isLocale } from "@/i18n/config";
import { TEACHER_COPY } from "@/i18n/app/teacher-copy";
import { listMyStudents, requireTeacher } from "@/lib/teacher/queries";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

export default async function TeacherStudentsPage({ params }: PageProps<"/[lang]/teacher">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const copy = TEACHER_COPY[lang].students;
  const ctx = await requireTeacher(lang);
  const students = await listMyStudents(ctx);

  return (
    <>
      <PageHeader title={copy.title} />
      {students.length === 0 ? (
        <EmptyState>{copy.empty}</EmptyState>
      ) : (
        <ul className="divide-y divide-rose-100 rounded-3xl bg-white ring-1 ring-rose-100">
          {students.map((s) => (
            <li key={s.id} className="grid gap-1.5 px-5 py-4 md:grid-cols-[1.6fr_1fr_1fr] md:items-center md:gap-4">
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
              </span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
