import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/admin/overview/shared";
import { AccessBadge, Badge, EmptyState, PageHeader } from "@/components/admin/ui";
import { BUTTON_SMALL } from "@/components/ui/styles";
import { isLocale } from "@/i18n/config";
import { ADMIN_COPY } from "@/i18n/app/admin-copy";
import { listPeople } from "@/lib/admin/queries";
import { ROLES } from "@/lib/auth/types";
import { formatDate } from "@/lib/format";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

const STATUSES = ["none", "active", "expired"] as const;

/** Glass pill fields, like the overview search. */
const FIELD =
  "h-11 rounded-full border border-white/70 bg-white/60 px-4 text-[14px] text-ink shadow-[0_8px_24px_-16px_rgba(120,40,80,.35)] backdrop-blur-xl outline-none focus:border-rose-300 focus:ring-2 focus:ring-rose-200";
const ROLE_TONE = { superadmin: "ink", teacher: "violet", student: "gray" } as const;
const GRID = "md:grid-cols-[1.6fr_0.7fr_1fr_1fr] md:items-center md:gap-4";

/** Name or email contain the text, or the phone contains its digits (spaces and + ignored). */
function matchesSearch(p: { full_name: string; email: string; phone: string | null }, q: string): boolean {
  const digits = q.replace(/[^0-9]/g, "");
  return (
    p.full_name.toLowerCase().includes(q) ||
    p.email.toLowerCase().includes(q) ||
    (digits.length >= 3 && (p.phone ?? "").replace(/[^0-9]/g, "").includes(digits))
  );
}

export default async function AdminUsersPage({ params, searchParams }: PageProps<"/[lang]/admin/users">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const copy = ADMIN_COPY[lang];
  const query = await searchParams;
  const q = typeof query.q === "string" ? query.q.trim().toLowerCase() : "";
  const role = ROLES.find((r) => r === query.role);
  const status = STATUSES.find((s) => s === query.status);

  const people = await listPeople(lang);
  const teacherName = new Map(people.filter((p) => p.role === "teacher").map((p) => [p.id, p.full_name || p.email]));
  const rows = people.filter(
    (p) =>
      (!q || matchesSearch(p, q)) &&
      (!role || p.role === role) &&
      (!status || (p.role === "student" && p.access.status === status)),
  );

  const pendingCount = people.filter((p) => p.role === "student" && p.access.status === "none").length;

  return (
    <>
      <PageHeader title={copy.users.title}>
        <Link href={`/${lang}/admin/users/new`} className={BUTTON_SMALL}>+ {copy.users.create}</Link>
      </PageHeader>
      <form method="get" className="mb-5 grid gap-2 sm:grid-cols-[1fr_auto_auto_auto]">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder={copy.users.searchPlaceholder}
          aria-label={copy.common.search}
          className={FIELD}
        />
        <select name="role" defaultValue={role ?? ""} aria-label={copy.common.role} className={FIELD}>
          <option value="">{copy.common.role}: {copy.common.all}</option>
          {ROLES.map((r) => (
            <option key={r} value={r}>{copy.common.roles[r]}</option>
          ))}
        </select>
        <select name="status" defaultValue={status ?? ""} aria-label={copy.common.status} className={FIELD}>
          <option value="">{copy.common.plan}: {copy.common.all}</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{copy.common.statuses[s]}</option>
          ))}
        </select>
        <button type="submit" className={BUTTON_SMALL}>{copy.common.search}</button>
      </form>
      {pendingCount > 0 && status !== "none" ? (
        <Link
          href={`/${lang}/admin/users?status=none`}
          className="mb-5 inline-flex items-center gap-2 rounded-full bg-amber-50 px-4 py-2 text-[13.5px] font-medium text-amber-800 ring-1 ring-amber-200 hover:bg-amber-100"
        >
          {copy.overview.pending}: {pendingCount}
        </Link>
      ) : null}

      {rows.length === 0 ? (
        <EmptyState>{copy.common.noResults}</EmptyState>
      ) : (
        <div className="overflow-hidden rounded-3xl bg-white ring-1 ring-rose-100">
        <div className={`hidden px-5 pb-2 pt-4 text-[11.5px] font-medium text-subtle md:grid ${GRID}`}>
          <span>{copy.dash.colUser}</span>
          <span>{copy.common.role}</span>
          <span>{copy.dash.colPlan}</span>
          <span>{copy.common.level} · {copy.common.teacher}</span>
        </div>
        <ul className="divide-y divide-rose-100/70">
          {rows.map((p) => (
            <li key={p.id}>
              <Link
                href={`/${lang}/admin/users/${p.id}`}
                className={`grid gap-1.5 px-5 py-3.5 transition-colors hover:bg-rose-50/50 ${GRID}`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <Avatar id={p.id} name={p.full_name || p.email} size={34} />
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-ink">{p.full_name || p.email}</span>
                    {p.full_name ? <span className="block truncate text-[12.5px] text-subtle" dir="ltr">{p.email}</span> : null}
                  </span>
                </span>
                <span className="flex flex-wrap items-center gap-1.5 ps-[46px] md:ps-0">
                  <Badge tone={ROLE_TONE[p.role]}>{copy.common.roles[p.role]}</Badge>
                  {p.blocked ? <Badge tone="rose">{copy.common.blocked}</Badge> : null}
                </span>
                <span className="flex flex-wrap items-center gap-2 ps-[46px] text-[13px] text-muted md:ps-0">
                  {p.role === "student" ? (
                    <>
                      <AccessBadge lang={lang} access={p.access} />
                      {p.access.expiresAt ? formatDate(p.access.expiresAt, lang) : null}
                    </>
                  ) : null}
                </span>
                <span className="truncate ps-[46px] text-[13px] text-muted md:ps-0">
                  {p.role === "student" ? `${p.level} · ${p.teacher_id ? teacherName.get(p.teacher_id) ?? "—" : copy.users.noTeacher}` : null}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        </div>
      )}
    </>
  );
}
