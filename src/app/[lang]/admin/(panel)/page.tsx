import Link from "next/link";
import { notFound } from "next/navigation";
import { AccessBadge, FormContext, PageHeader, SectionTitle, StatCard, StatusBanner } from "@/components/admin/ui";
import { fill } from "@/components/student/learn/dashboard-cards";
import { BUTTON_GHOST } from "@/components/ui/styles";
import { WhatsappLink } from "@/components/ui/whatsapp-link";
import { isLocale, type Locale } from "@/i18n/config";
import { ADMIN_COPY } from "@/i18n/app/admin-copy";
import { renewPlan } from "@/lib/admin/actions";
import { listPeople, type Person } from "@/lib/admin/queries";
import { formatDate } from "@/lib/format";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

const EXPIRED_WINDOW_DAYS = 60;
const DAY_MS = 86_400_000;
type Group = "expiring" | "expired" | "pending";

async function loadOverview(lang: Locale) {
  const people = await listPeople(lang);
  const since = Date.now() - EXPIRED_WINDOW_DAYS * DAY_MS;
  const students = people.filter((p) => p.role === "student" && !p.blocked);
  const byEnd = (a: Person, b: Person) => Date.parse(a.access.expiresAt ?? "") - Date.parse(b.access.expiresAt ?? "");
  return {
    people,
    students,
    groups: {
      expiring: students.filter((p) => p.access.status === "active" && p.access.expiringSoon).sort(byEnd),
      expired: students.filter((p) => p.access.status === "expired" && Date.parse(p.access.expiresAt ?? "") >= since).sort(byEnd).reverse(),
      pending: students.filter((p) => p.access.status === "none"),
    } satisfies Record<Group, Person[]>,
  };
}

export default async function AdminOverviewPage({ params, searchParams }: PageProps<"/[lang]/admin">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { status } = await searchParams;
  const copy = ADMIN_COPY[lang];
  const { people, students, groups } = await loadOverview(lang);
  const active = students.filter((p) => p.access.status === "active");

  return (
    <>
      <PageHeader title={copy.overview.title} />
      <StatusBanner lang={lang} status={status} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label={copy.overview.students} value={students.length} />
        <StatCard label={copy.overview.activeBasic} value={active.filter((p) => p.access.plan === "basic").length} />
        <StatCard label={copy.overview.activePro} value={active.filter((p) => p.access.plan === "pro").length} />
        <StatCard label={copy.overview.expiring} value={groups.expiring.length} tone={groups.expiring.length ? "warn" : "default"} />
        <StatCard label={copy.overview.expired} value={students.filter((p) => p.access.status === "expired").length} />
        <StatCard label={copy.overview.pending} value={groups.pending.length} tone={groups.pending.length ? "warn" : "default"} />
        <StatCard label={copy.overview.teachers} value={people.filter((p) => p.role === "teacher").length} />
      </div>

      <section className="mt-8">
        <SectionTitle>{copy.overview.followUp}</SectionTitle>
        <p className="-mt-2 mb-4 text-[13px] text-subtle">{copy.overview.followUpHint}</p>
        <div className="grid gap-4 lg:grid-cols-3">
          {(["expiring", "expired", "pending"] as const).map((group) => (
            <FollowUpList key={group} lang={lang} group={group} people={groups[group]} />
          ))}
        </div>
      </section>
    </>
  );
}

function FollowUpList({ lang, group, people }: { lang: Locale; group: Group; people: Person[] }) {
  const copy = ADMIN_COPY[lang];
  const t = copy.overview;
  const template = group === "expiring" ? t.msgExpiring : group === "expired" ? t.msgExpired : t.msgPending;
  return (
    <div className="rounded-3xl bg-white p-4 ring-1 ring-rose-100">
      <h3 className="mb-2 flex items-center justify-between px-1 text-[14px] font-semibold text-rose-900">
        {t.groups[group]} <span className="text-[13px] font-normal text-subtle tabular-nums">{people.length}</span>
      </h3>
      {people.length === 0 ? (
        <p className="px-1 py-3 text-[13px] text-subtle">{t.nobody}</p>
      ) : (
        <ul className="divide-y divide-rose-100">
          {people.map((p) => {
            const date = formatDate(p.access.expiresAt, lang);
            const message = fill(template, { name: p.full_name || "", date });
            return (
              <li key={p.id} className="flex items-center gap-2 py-2.5">
                <Link href={`/${lang}/admin/users/${p.id}`} className="min-w-0 flex-1 hover:underline">
                  <span className="block truncate text-[14px] font-medium text-ink">{p.full_name || p.email}</span>
                  <span className="flex flex-wrap items-center gap-1.5 text-[12px] text-subtle">
                    {group === "pending" ? <AccessBadge lang={lang} access={p.access} /> : `${group === "expiring" ? t.endsOn : t.endedOn} ${date}`}
                    {p.phone ? null : <span>· {t.noPhone}</span>}
                  </span>
                </Link>
                <WhatsappLink phone={p.phone} label={copy.users.writeWhatsapp} message={message} />
                {group !== "pending" ? (
                  <form action={renewPlan}>
                    <FormContext lang={lang} back={`/${lang}/admin`} />
                    <input type="hidden" name="userId" value={p.id} />
                    <button type="submit" className={`${BUTTON_GHOST} !px-3 !py-1.5 text-[12.5px]`}>{t.renew}</button>
                  </form>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
