import Link from "next/link";
import { notFound } from "next/navigation";
import { AccessBadge, PageHeader, SectionTitle, StatCard } from "@/components/admin/ui";
import { isLocale } from "@/i18n/config";
import { ADMIN_COPY } from "@/i18n/app/admin-copy";
import { listPeople } from "@/lib/admin/queries";
import { formatDate } from "@/lib/format";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

export default async function AdminOverviewPage({ params }: PageProps<"/[lang]/admin">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const copy = ADMIN_COPY[lang];
  const people = await listPeople(lang);

  const students = people.filter((p) => p.role === "student");
  const active = students.filter((p) => p.access.status === "active");
  const expiring = active.filter((p) => p.access.expiringSoon);

  return (
    <>
      <PageHeader title={copy.overview.title} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label={copy.overview.students} value={students.length} />
        <StatCard label={copy.overview.activeBasic} value={active.filter((p) => p.access.plan === "basic").length} />
        <StatCard label={copy.overview.activePro} value={active.filter((p) => p.access.plan === "pro").length} />
        <StatCard label={copy.overview.expiring} value={expiring.length} tone={expiring.length ? "warn" : "default"} />
        <StatCard label={copy.overview.expired} value={students.filter((p) => p.access.status === "expired").length} />
        <StatCard label={copy.overview.pending} value={students.filter((p) => p.access.status === "none").length} tone={students.some((p) => p.access.status === "none") ? "warn" : "default"} />
        <StatCard label={copy.overview.teachers} value={people.filter((p) => p.role === "teacher").length} />
      </div>

      <section className="mt-8">
        <SectionTitle>{copy.overview.expiringList}</SectionTitle>
        {expiring.length === 0 ? (
          <p className="text-[14px] text-subtle">{copy.overview.nothingExpiring}</p>
        ) : (
          <ul className="divide-y divide-rose-100 rounded-3xl bg-white ring-1 ring-rose-100">
            {expiring.map((p) => (
              <li key={p.id}>
                <Link href={`/${lang}/admin/users/${p.id}`} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 hover:bg-rose-50/50">
                  <span className="font-medium text-ink">{p.full_name || p.email}</span>
                  <span className="flex items-center gap-2 text-[13px] text-muted">
                    <AccessBadge lang={lang} access={p.access} />
                    {formatDate(p.access.expiresAt, lang)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
