import { notFound } from "next/navigation";
import { EmptyState, PageHeader } from "@/components/admin/ui";
import { isLocale } from "@/i18n/config";
import { ADMIN_COPY } from "@/i18n/app/admin-copy";
import { listLiveClasses, listPeople } from "@/lib/admin/queries";
import { formatDateTime } from "@/lib/format";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

export default async function AdminLivePage({ params }: PageProps<"/[lang]/admin/live">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const copy = ADMIN_COPY[lang];
  const [classes, people] = await Promise.all([listLiveClasses(lang), listPeople(lang)]);
  const nameOf = new Map(people.map((p) => [p.id, p.full_name || p.email]));

  return (
    <>
      <PageHeader title={copy.live.title} />
      {classes.length === 0 ? (
        <EmptyState>{copy.live.empty}</EmptyState>
      ) : (
        <ul className="divide-y divide-rose-100 rounded-3xl bg-white text-[14px] ring-1 ring-rose-100">
          {classes.map((c) => (
            <li key={c.id} className="grid gap-1 px-5 py-3.5 md:grid-cols-[1.5fr_1fr_1fr_auto] md:items-center md:gap-4">
              <span className="font-medium text-ink">{c.title} <span className="text-subtle" dir="ltr">· {c.level}</span></span>
              <span className="text-muted">{nameOf.get(c.teacher_id) ?? "—"}</span>
              <span className="text-muted">
                {formatDateTime(c.starts_at, lang)} · {c.duration_min} {copy.live.duration} · {c.max_students} {copy.live.group}
              </span>
              {c.meet_url ? (
                <a href={c.meet_url} target="_blank" rel="noopener noreferrer" className="text-rose-700 hover:underline">{copy.live.link}</a>
              ) : <span className="text-subtle">—</span>}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
