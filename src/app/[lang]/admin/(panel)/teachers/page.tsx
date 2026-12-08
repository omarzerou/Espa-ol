import Link from "next/link";
import { notFound } from "next/navigation";
import { EmptyState, PageHeader } from "@/components/admin/ui";
import { isLocale } from "@/i18n/config";
import { ADMIN_COPY } from "@/i18n/app/admin-copy";
import { listPeople } from "@/lib/admin/queries";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

export default async function AdminTeachersPage({ params }: PageProps<"/[lang]/admin/teachers">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const copy = ADMIN_COPY[lang];
  const people = await listPeople(lang);
  const teachers = people.filter((p) => p.role === "teacher");

  return (
    <>
      <PageHeader title={copy.teachers.title} />
      {teachers.length === 0 ? (
        <EmptyState>{copy.teachers.empty}</EmptyState>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {teachers.map((t) => {
            const students = people.filter((p) => p.teacher_id === t.id);
            return (
              <li key={t.id}>
                <Link href={`/${lang}/admin/users/${t.id}`} className="block rounded-3xl bg-white p-5 ring-1 ring-rose-100 hover:ring-rose-200">
                  <p className="font-medium text-ink">{t.full_name || t.email}</p>
                  <p className="text-[13px] text-subtle" dir="ltr">{t.email}</p>
                  <p className="mt-3 text-[13.5px] text-muted">
                    {copy.teachers.students}: <span className="font-semibold text-rose-900">{students.length}</span>
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
