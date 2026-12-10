import { notFound } from "next/navigation";
import { AlertsBell, Greeting, TeacherSearch, type Alert, type SearchEntry } from "@/components/teacher/dashboard-client";
import { Agenda, NeedNudge, NextClassHero, StatTiles, StudentsTable, WeeklyActivity, type StudentWithPhoto } from "@/components/teacher/dashboard";
import styles from "@/components/teacher/teacher.module.css";
import { isLocale, type Locale } from "@/i18n/config";
import { TEACHER_COPY } from "@/i18n/app/teacher-copy";
import { plural } from "@/i18n/plural";
import { signedPhotoUrl } from "@/lib/account/photo";
import { LEVEL_CODES } from "@/lib/auth/types";
import { schoolDay } from "@/lib/student/engagement";
import { daysBetween } from "@/lib/teacher/days";
import { getTeacherDashboard, requireTeacher, type TeacherDashboard, type TeacherLiveClass } from "@/lib/teacher/queries";

// Per-user data read on every request: navigations here may wait for the server.
export const instant = false;

const SCHOOL_TZ = "Europe/Madrid";
const TABLE_ROWS = 5;
const NUDGE_ROWS = 4;
const NUDGE_AFTER_DAYS = 3;

function schoolHour(now: Date): number {
  return Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: SCHOOL_TZ }).format(now));
}

function levelRange(students: { level: string }[]): string | null {
  const used = LEVEL_CODES.filter((code) => students.some((s) => s.level === code));
  if (used.length === 0) return null;
  return used.length === 1 ? used[0] : `${used[0]} – ${used[used.length - 1]}`;
}

function isOver(c: TeacherLiveClass, now: number): boolean {
  return Date.parse(c.starts_at) + c.duration_min * 60_000 < now;
}

async function withPhotos(students: TeacherDashboard["students"]): Promise<StudentWithPhoto[]> {
  // RLS already limited these profiles to her own students, so the photos may be signed.
  return Promise.all(students.map(async (s) => ({ ...s, photo: await signedPhotoUrl(s.photo_path) })));
}

function searchEntries(lang: Locale, data: TeacherDashboard): SearchEntry[] {
  const copy = TEACHER_COPY[lang].dashboard;
  const students = data.students.map((s) => ({
    label: s.full_name || s.email,
    sub: `${s.level} · ${s.email}`,
    href: `/${lang}/teacher/students/${s.id}`,
    kind: copy.kindStudent,
  }));
  const classes = [...data.schedule.upcoming, ...data.schedule.past].map((c) => ({
    label: c.title,
    sub: `${c.level} · ${schoolDay(new Date(c.starts_at))}`,
    href: `/${lang}/teacher/live?edit=${c.id}#form`,
    kind: copy.kindClass,
  }));
  return [...students, ...classes];
}

export default async function TeacherHomePage({ params }: PageProps<"/[lang]/teacher">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const copy = TEACHER_COPY[lang].dashboard;
  const ctx = await requireTeacher(lang);
  const now = new Date();
  const data = await getTeacherDashboard(ctx, now);
  const students = await withPhotos(data.students);
  const nowMs = now.getTime();
  const daysSince = (day: string) => daysBetween(day, data.today);
  const idle = (s: StudentWithPhoto) => (s.lastActiveDay === null ? Number.POSITIVE_INFINITY : daysSince(s.lastActiveDay));

  const all = [...data.schedule.upcoming, ...data.schedule.past];
  const todays = all.filter((c) => schoolDay(new Date(c.starts_at)) === data.today).sort((a, b) => a.starts_at.localeCompare(b.starts_at));
  const next = data.schedule.upcoming[0] ?? null;
  const activeToday = students.filter((s) => s.lastActiveDay === data.today).length;
  const needNudge = students.filter((s) => idle(s) >= NUDGE_AFTER_DAYS).sort((a, b) => idle(b) - idle(a));
  // Most recently active first in the overview table.
  const byActivity = [...students].sort((a, b) => idle(a) - idle(b) || b.streak - a.streak);

  const alerts: Alert[] = [
    ...todays
      .filter((c) => !isOver(c, nowMs))
      .map((c) => ({ text: copy.alertClassToday.replace("{title}", c.title), href: `/${lang}/teacher/live?edit=${c.id}#form` })),
    ...(needNudge.length > 0 ? [{ text: plural(lang, needNudge.length, copy.counts.inactive), href: `/${lang}/teacher/students` }] : []),
  ];
  const range = levelRange(students);
  const name = (ctx.profile.full_name || ctx.email).split(/\s+/)[0];
  const summary = [
    todays.length > 0 ? plural(lang, todays.length, copy.counts.classesToday) : copy.noClassesToday,
    activeToday > 0 ? plural(lang, activeToday, copy.counts.activeToday) : copy.noneActiveToday,
  ].join(" ");

  return (
    <>
      <div className={`${styles.enter} relative z-20 flex flex-wrap items-end justify-between gap-4`}>
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex h-6 items-center rounded-full bg-[#1d1d1f] px-2.5 text-[12px] font-semibold text-white">{copy.role}</span>
            {range ? (
              <span className="inline-flex h-6 items-center gap-1 rounded-full bg-[rgb(217_58_111/0.14)] px-2.5 text-[12px] font-semibold text-[#c72e63]">
                <span>{copy.levels.replace("{range}", "").trim()}</span>
                <span dir="ltr">{range}</span>
              </span>
            ) : null}
          </div>
          <h1 className="text-[34px] leading-[1.1] font-bold tracking-[-0.04em] md:text-[48px] md:leading-[1.03]">
            <Greeting name={name} forms={copy.greeting} serverHour={schoolHour(now)} />
          </h1>
          <p className="text-[15px] text-[#6e6e73] md:text-[16px]">{summary}</p>
        </div>
        <div className={`${styles.glass} backdrop-blur-[26px] backdrop-saturate-[1.7] flex h-12 w-full items-center gap-2.5 rounded-full ps-4 pe-2 md:w-auto md:min-w-[300px]`}>
          <TeacherSearch entries={searchEntries(lang, data)} placeholder={copy.search} label={copy.searchLabel} empty={copy.noResults} />
          <AlertsBell alerts={alerts} label={copy.bell} empty={copy.bellEmpty} />
        </div>
      </div>

      <NextClassHero lang={lang} next={next} />

      <div className="grid grid-cols-12 gap-4 md:gap-5">
        <StatTiles
          lang={lang}
          stats={{
            active: data.activeThisWeek,
            activeDelta: data.activeThisWeek - data.activeLastWeek,
            classes: data.classesThisMonth,
            lessons: data.lessonsThisWeek,
            xp: data.xpThisWeek,
          }}
        />
        <StudentsTable
          lang={lang}
          title={copy.tableTitle}
          students={byActivity}
          today={data.today}
          daysSince={daysSince}
          limit={TABLE_ROWS}
          seeAllHref={`/${lang}/teacher/students`}
        />
        <Agenda lang={lang} today={todays} upcoming={data.schedule.upcoming} now={nowMs} />
        <NeedNudge lang={lang} students={needNudge.slice(0, NUDGE_ROWS)} daysSince={daysSince} />
        <WeeklyActivity lang={lang} week={data.week} today={data.today} />
      </div>
    </>
  );
}
