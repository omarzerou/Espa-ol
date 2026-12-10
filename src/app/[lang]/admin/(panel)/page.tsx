import { notFound } from "next/navigation";
import { AlertsTile, type FollowUpGroup } from "@/components/admin/overview/alerts";
import { ContentTile, PlansTile, RevenueTile } from "@/components/admin/overview/charts";
import { KPI_TONES, KpiTile, OverviewHeader } from "@/components/admin/overview/header";
import { LatestUsersTile, TeachersTile, type TeacherSummary } from "@/components/admin/overview/people";
import { fillText } from "@/components/admin/overview/shared";
import { Badge, StatusBanner } from "@/components/admin/ui";
import { isLocale, type Locale } from "@/i18n/config";
import { ADMIN_COPY } from "@/i18n/app/admin-copy";
import { getOverviewExtras, isLiveNow, listPeople, type LiveClassRow, type Person } from "@/lib/admin/queries";
import { LEVEL_CODES, type LevelCode } from "@/lib/auth/types";
import { listLevelsAdmin } from "@/lib/content/admin-queries";
import { formatMoney, formatNumber } from "@/lib/format";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

const EXPIRED_WINDOW_DAYS = 60;
const DAY_MS = 86_400_000;
const LATEST_USERS = 5;
const MAX_TEACHERS = 5;

function followUpGroups(students: Person[]): Record<FollowUpGroup, Person[]> {
  const since = Date.now() - EXPIRED_WINDOW_DAYS * DAY_MS;
  const end = (p: Person) => Date.parse(p.access.expiresAt ?? "");
  const byEnd = (a: Person, b: Person) => end(a) - end(b);
  return {
    expiring: students.filter((p) => p.access.status === "active" && p.access.expiringSoon).sort(byEnd),
    expired: students.filter((p) => p.access.status === "expired" && end(p) >= since).sort(byEnd).reverse(),
    pending: students.filter((p) => p.access.status === "none"),
  };
}

/** "A1 – B1" from the levels of a teacher's students. */
function levelRange(levels: LevelCode[]): string {
  const sorted = LEVEL_CODES.filter((code) => levels.includes(code));
  if (sorted.length === 0) return "";
  return sorted.length === 1 ? sorted[0] : `${sorted[0]} – ${sorted[sorted.length - 1]}`;
}

function summarizeTeachers(people: Person[], soon: LiveClassRow[]): TeacherSummary[] {
  const now = Date.now();
  return people
    .filter((p) => p.role === "teacher")
    .map((person) => {
      const mine = people.filter((p) => p.role === "student" && p.teacher_id === person.id);
      return {
        person,
        students: mine.length,
        levels: levelRange(mine.map((p) => p.level)),
        liveNow: soon.some((c) => c.teacher_id === person.id && isLiveNow(c, now)),
      };
    })
    .sort((a, b) => Number(b.liveNow) - Number(a.liveNow) || b.students - a.students)
    .slice(0, MAX_TEACHERS);
}

function percentChange(current: number, previous: number): number | null {
  if (previous <= 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}

async function loadOverview(lang: Locale, range: 6 | 12) {
  const [people, extras, levels] = await Promise.all([listPeople(lang), getOverviewExtras(lang, range), listLevelsAdmin(lang)]);
  const students = people.filter((p) => p.role === "student");
  const now = new Date();
  const monthStart = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1);
  const newThisMonth = students.filter((p) => Date.parse(p.created_at) >= monthStart).length;
  const classesWithoutLink = extras.liveSoon.filter((c) => !c.meet_url && Date.parse(c.starts_at) > now.getTime());
  return { people, students, extras, levels, newThisMonth, classesWithoutLink };
}

export default async function AdminOverviewPage({ params, searchParams }: PageProps<"/[lang]/admin">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const query = await searchParams;
  const range = query.range === "12" ? 12 : 6;
  const t = ADMIN_COPY[lang].dash;
  const { people, students, extras, levels, newThisMonth, classesWithoutLink } = await loadOverview(lang, range);

  const unblocked = students.filter((p) => !p.blocked);
  const active = unblocked.filter((p) => p.access.status === "active");
  const pro = active.filter((p) => p.access.plan === "pro").length;
  const groups = followUpGroups(unblocked);
  const alertCount = groups.expiring.length + groups.expired.length + groups.pending.length + classesWithoutLink.length;

  const months = extras.months;
  const thisMonth = months[months.length - 1]?.total ?? 0;
  const change = percentChange(thisMonth, months[months.length - 2]?.total ?? 0);

  return (
    <>
      <OverviewHeader lang={lang} alertCount={alertCount} />
      <StatusBanner lang={lang} status={query.status} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-12 lg:gap-5">
        <KpiTile
          delay={0.04}
          icon="users"
          tone={KPI_TONES.rose}
          value={formatNumber(students.length, lang)}
          label={t.kpiStudents}
          badge={newThisMonth > 0 ? <Badge tone="mint">{fillText(t.kpiNew, { n: formatNumber(newThisMonth, lang) })}</Badge> : null}
        />
        <KpiTile delay={0.08} icon="star" tone={KPI_TONES.amber} value={formatNumber(pro, lang)} label={t.kpiPro} />
        <KpiTile
          delay={0.12}
          icon="coins"
          tone={KPI_TONES.green}
          value={formatMoney(thisMonth, extras.currency, lang)}
          label={t.kpiIncome}
          badge={change === null ? null : (
            <span title={fillText(t.vsLastMonth, { n: change })}>
              <Badge tone={change >= 0 ? "mint" : "red"}>{`${change > 0 ? "+" : ""}${change}%`}</Badge>
            </span>
          )}
        />
        <KpiTile delay={0.16} icon="video" tone={KPI_TONES.violet} value={formatNumber(extras.liveThisMonth, lang)} label={t.kpiLive} />

        <RevenueTile lang={lang} months={months} currency={extras.currency} mixedCurrency={extras.mixedCurrency} range={range} />
        <PlansTile lang={lang} pro={pro} basic={active.length - pro} noPlan={unblocked.length - active.length} />

        <LatestUsersTile lang={lang} people={people.slice(0, LATEST_USERS)} />
        <TeachersTile lang={lang} teachers={summarizeTeachers(people, extras.liveSoon)} />

        <ContentTile lang={lang} levels={levels} />
        <AlertsTile lang={lang} groups={groups} classesWithoutLink={classesWithoutLink} />
      </div>
    </>
  );
}
