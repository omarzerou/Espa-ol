import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import { LocalTime } from "@/components/ui/local-time";
import { WhatsappLink } from "@/components/ui/whatsapp-link";
import { initialsOf } from "@/config/avatars";
import type { Locale } from "@/i18n/config";
import { TEACHER_COPY } from "@/i18n/app/teacher-copy";
import { plural } from "@/i18n/plural";
import type { TeacherLiveClass, TeacherStudent } from "@/lib/teacher/queries";
import { CopyLinkButton, LocalClock, StartsIn } from "./dashboard-client";
import styles from "./teacher.module.css";

const INTL_LOCALE = { ar: "ar-MA-u-nu-latn", es: "es-ES" } as const;
const ROSE = "#c72e63";
const BUBBLES = ["#5E5CE6", "#FF9F0A", "#30B0C7", "#34C759", "#AF52DE", "#D93A6F", "#E0A458"];

export type StudentWithPhoto = TeacherStudent & { photo: string | null };

function copyOf(lang: Locale) {
  return TEACHER_COPY[lang].dashboard;
}

/** Same colour for the same student every time. */
function bubbleColor(id: string): string {
  let hash = 0;
  for (const ch of id) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return BUBBLES[hash % BUBBLES.length];
}

export function StudentBubble({ student, size = 34, online = false }: { student: StudentWithPhoto; size?: number; online?: boolean }) {
  const name = student.full_name || student.email;
  return (
    <span className="relative shrink-0" style={{ width: size, height: size }}>
      {student.photo ? (
        // eslint-disable-next-line @next/next/no-img-element -- short-lived signed link, not optimisable
        <img src={student.photo} alt="" width={size} height={size} className="size-full rounded-full object-cover" />
      ) : (
        <span
          aria-hidden="true"
          className="flex size-full items-center justify-center rounded-full font-bold text-white"
          style={{ background: bubbleColor(student.id), fontSize: size * 0.4 }}
        >
          {initialsOf(name).slice(0, 1)}
        </span>
      )}
      {online ? <span className="absolute -end-px -bottom-px size-2.5 rounded-full border-2 border-white bg-[#34C759] box-content" /> : null}
    </span>
  );
}

function Pill({ children, tone = "rose" }: { children: ReactNode; tone?: "rose" | "indigo" | "green" | "dark" }) {
  const tones = {
    rose: "bg-[rgb(217_58_111/0.14)] text-[#c72e63]",
    indigo: "bg-[rgb(94_92_230/0.12)] text-[#5e5ce6]",
    green: "bg-[rgb(52_199_89/0.14)] text-[#1e8a4c]",
    dark: "bg-[#1d1d1f] text-white",
  };
  return <span className={`inline-flex h-[22px] items-center whitespace-nowrap rounded-full px-[9px] text-[11px] font-semibold ${tones[tone]}`}>{children}</span>;
}

function TileHead({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <h2 className="text-[15px] font-semibold">{title}</h2>
      {children}
    </div>
  );
}

function SeeAll({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={`${styles.go} text-[12px] font-semibold text-[#c72e63] hover:underline`}>
      {children} <span className={styles.arrow} aria-hidden="true">→</span>
    </Link>
  );
}

/** Details joined by " · ", each one isolated so numbers never jump across in Arabic; a line never starts with "·". */
function MetaLine({ parts }: { parts: ReactNode[] }) {
  return (
    <>
      {parts.map((part, i) => (
        <Fragment key={i}>
          <span className="whitespace-nowrap">
            <bdi>{part}</bdi>
            {i < parts.length - 1 ? " ·" : null}
          </span>{" "}
        </Fragment>
      ))}
    </>
  );
}

/** "today", "yesterday", "4 days ago"... from two school days. */
export function relativeDay(lang: Locale, daysAgo: number): string {
  return new Intl.RelativeTimeFormat(INTL_LOCALE[lang], { numeric: "auto" }).format(-daysAgo, "day");
}

// ---------- Hero: next live class ----------

export function NextClassHero({ lang, next }: { lang: Locale; next: TeacherLiveClass | null }) {
  const copy = copyOf(lang);
  const live = TEACHER_COPY[lang].live;
  const base = `/${lang}/teacher/live`;
  return (
    <section className={`${styles.tile} backdrop-blur-[28px] backdrop-saturate-[1.8] ${styles.hero} flex flex-wrap items-center gap-5 p-6 md:gap-6 md:px-8 md:py-7`}>
      <span className={`${styles.pulse} flex size-16 shrink-0 items-center justify-center rounded-full bg-white`} aria-hidden="true">
        <svg width="30" height="30" viewBox="0 0 24 24" className="text-[#4a1026]">
          <path fill="currentColor" d="M4 20q-.825 0-1.412-.587T2 18V6q0-.825.588-1.412T4 4h12q.825 0 1.413.588T18 6v4.5l3.15-3.15q.25-.25.55-.125t.3.475v8.6q0 .35-.3.475t-.55-.125L18 13.5V18q0 .825-.587 1.413T16 20z" />
        </svg>
      </span>
      <div className="flex min-w-0 flex-[1_1_260px] flex-col gap-1.5">
        <span className="text-[12px] font-semibold tracking-[0.08em] text-[#f8c9da] uppercase">
          {copy.eyebrow} {next ? <StartsIn lang={lang} iso={next.starts_at} durationMin={next.duration_min} liveNow={copy.liveNow} /> : null}
        </span>
        {next ? (
          <>
            <span className="text-[28px] leading-[1.05] font-bold tracking-[-0.03em] break-words md:text-[34px]">{next.title}</span>
            <span className="text-[13px] text-[#f8c9da]">
              <MetaLine
                parts={[
                  <LocalTime key="t" iso={next.starts_at} lang={lang} />,
                  copy.minutes.replace("{n}", String(next.duration_min)),
                  <span key="l" dir="ltr">{next.level}</span>,
                  plural(lang, next.max_students, copy.counts.seats),
                  next.only_my_students ? live.forMine : live.forLevel,
                ]}
              />
            </span>
          </>
        ) : (
          <>
            <span className="text-[26px] leading-[1.1] font-bold tracking-[-0.03em] md:text-[30px]">{copy.noClass}</span>
            <span className="text-[13px] text-[#f8c9da]">{copy.noClassHint}</span>
          </>
        )}
      </div>
      <div className="flex flex-wrap gap-2.5">
        {next?.meet_url ? (
          <>
            <CopyLinkButton url={next.meet_url} label={copy.copyLink} copied={copy.copied} failed={copy.copyFailed} />
            <a
              href={next.meet_url}
              target="_blank"
              rel="noopener noreferrer"
              className={`${styles.btn} ${styles.go} inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-[14px] font-semibold text-[#4a1026]`}
            >
              {copy.start} <span className={styles.arrow} aria-hidden="true">→</span>
            </a>
          </>
        ) : (
          <Link
            href={next ? `${base}?edit=${next.id}#form` : `${base}#form`}
            className={`${styles.btn} ${styles.go} inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-[14px] font-semibold text-[#4a1026]`}
          >
            {next ? copy.addLink : copy.planClass} <span className={styles.arrow} aria-hidden="true">→</span>
          </Link>
        )}
      </div>
    </section>
  );
}

// ---------- Stat tiles ----------

interface Stat {
  value: number;
  label: string;
  icon: string;
  tint: string;
  color: string;
  delta?: number;
}

const ICONS = {
  users: "M1 17.2q0-.85.438-1.562T2.6 14.55q1.55-.775 3.15-1.162T9 13t3.25.388t3.15 1.162q.725.375 1.163 1.088T17 17.2v.8q0 .825-.587 1.413T15 20H3q-.825 0-1.412-.587T1 18zM6.175 10.825Q5 9.65 5 8t1.175-2.825T9 4t2.825 1.175T13 8t-1.175 2.825T9 12t-2.825-1.175",
  video: "M4 20q-.825 0-1.412-.587T2 18V6q0-.825.588-1.412T4 4h12q.825 0 1.413.588T18 6v4.5l3.15-3.15q.25-.25.55-.125t.3.475v8.6q0 .35-.3.475t-.55-.125L18 13.5V18q0 .825-.587 1.413T16 20z",
  book: "M5 21q-.825 0-1.412-.587T3 19V5q0-.825.588-1.412T5 3h14q.825 0 1.413.588T21 5v14q0 .825-.587 1.413T19 21zm3-4h5q.425 0 .713-.288T14 16t-.288-.712T13 15H8q-.425 0-.712.288T7 16t.288.713T8 17m0-4h8q.425 0 .713-.288T17 12t-.288-.712T16 11H8q-.425 0-.712.288T7 12t.288.713T8 13m0-4h8q.425 0 .713-.288T17 8t-.288-.712T16 7H8q-.425 0-.712.288T7 8t.288.713T8 9",
  star: "m12 17.275l-4.15 2.5q-.275.175-.575.15t-.525-.2t-.35-.437t-.05-.588l1.1-4.725L3.775 10.8q-.25-.225-.312-.513t.037-.562t.3-.45t.55-.225l4.85-.425l1.875-4.45q.125-.3.388-.45t.537-.15t.537.15t.388.45l1.875 4.45l4.85.425q.35.05.55.225t.3.45t.038.563t-.313.512l-3.675 3.175l1.1 4.725q.075.325-.05.588t-.35.437t-.525.2t-.575-.15z",
};

export function StatTiles({ lang, stats }: { lang: Locale; stats: { active: number; activeDelta: number; classes: number; lessons: number; xp: number } }) {
  const copy = copyOf(lang);
  const fmt = new Intl.NumberFormat(INTL_LOCALE[lang]);
  const tiles: Stat[] = [
    { value: stats.active, label: copy.statActive, icon: ICONS.users, tint: "rgb(217 58 111 / 0.14)", color: ROSE, delta: stats.activeDelta },
    { value: stats.classes, label: copy.statClasses, icon: ICONS.video, tint: "#FFF1D6", color: "#B7791F" },
    { value: stats.lessons, label: copy.statLessons, icon: ICONS.book, tint: "rgb(94 92 230 / 0.12)", color: "#5E5CE6" },
    { value: stats.xp, label: copy.statXp, icon: ICONS.star, tint: "rgb(224 164 88 / 0.16)", color: "#E0A458" },
  ];
  return (
    <>
      {tiles.map((t, i) => (
        <section key={t.label} className={`${styles.tile} backdrop-blur-[28px] backdrop-saturate-[1.8] col-span-6 flex flex-col gap-3 p-[18px] lg:col-span-3`} style={{ animationDelay: `${0.08 + i * 0.04}s` }}>
          <div className="flex items-center justify-between">
            <span className="flex size-[38px] items-center justify-center rounded-xl" style={{ background: t.tint }} aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" style={{ color: t.color }}>
                <path fill="currentColor" d={t.icon} />
              </svg>
            </span>
            {t.delta ? (
              <span
                title={copy.vsLastWeek}
                className={`inline-flex h-[22px] items-center gap-0.5 rounded-full px-2 text-[11px] font-bold ${t.delta > 0 ? "bg-[rgb(52_199_89/0.14)] text-[#1e8a4c]" : "bg-[rgb(255_59_48/0.12)] text-[#c0392b]"}`}
              >
                <span dir="ltr">{t.delta > 0 ? `+${t.delta}` : t.delta}</span>
                <span className="sr-only">{copy.vsLastWeek}</span>
              </span>
            ) : null}
          </div>
          <div className="flex flex-col leading-[1.1]">
            <span className="text-[30px] font-bold tracking-[-0.03em] tabular-nums">{fmt.format(t.value)}</span>
            <span className="text-[12px] text-[#6e6e73]">{t.label}</span>
          </div>
        </section>
      ))}
    </>
  );
}

// ---------- Students table (cards on mobile) ----------

interface StudentsTableProps {
  lang: Locale;
  students: StudentWithPhoto[];
  today: string;
  daysSince: (day: string) => number;
  limit?: number;
  seeAllHref?: string;
  title: string;
  /** Badge next to the title (e.g. how many students). */
  badge?: string;
  /** Full width (the students page) instead of the 7/12 column of the home. */
  wide?: boolean;
}

export function StudentsTable({ lang, students, today, daysSince, limit, seeAllHref, title, badge, wide = false }: StudentsTableProps) {
  const copy = copyOf(lang);
  const rows = limit ? students.slice(0, limit) : students;
  return (
    <section className={`${styles.tile} backdrop-blur-[28px] backdrop-saturate-[1.8] col-span-12 flex flex-col gap-1.5 p-[22px] ${wide ? "" : "lg:col-span-7"}`} style={{ animationDelay: ".24s" }}>
      <TileHead title={title}>
        {seeAllHref && students.length > 0 ? <SeeAll href={seeAllHref}>{copy.seeAll}</SeeAll> : null}
        {badge ? <Pill>{badge}</Pill> : null}
      </TileHead>
      {rows.length === 0 ? (
        <p className="py-6 text-[14px] text-[#6e6e73]">{copy.noStudents}</p>
      ) : (
        <>
          <div className="hidden gap-3 pt-2.5 pb-1 text-[11px] font-semibold text-[#8e8e93] sm:flex" aria-hidden="true">
            <span className="flex-[1.4]">{copy.colStudent}</span>
            <span className="w-11">{copy.colLevel}</span>
            <span className="flex-1">{copy.colProgress}</span>
            <span className="w-16">{copy.colStreak}</span>
            <span className="w-24 text-end">{copy.colLast}</span>
          </div>
          <ul>
            {rows.map((s) => {
              const pct = s.levelTotal ? Math.round((s.levelDone / s.levelTotal) * 100) : 0;
              const last = s.lastActiveDay === null ? copy.never : relativeDay(lang, daysSince(s.lastActiveDay));
              return (
                <li key={s.id} className="border-b border-[rgb(20_20_40/0.06)] last:border-0">
                  <Link
                    href={`/${lang}/teacher/students/${s.id}`}
                    className="-mx-2 grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 rounded-2xl px-2 py-2.5 transition-colors hover:bg-white/60 sm:flex sm:gap-3"
                  >
                    <span className="flex min-w-0 items-center gap-2.5 sm:flex-[1.4]">
                      <StudentBubble student={s} online={s.lastActiveDay === today} />
                      <span className="truncate text-[14px] font-semibold">{s.full_name || s.email}</span>
                      {s.lastActiveDay === today ? <span className="sr-only">{copy.activeToday}</span> : null}
                    </span>
                    <span className="sm:w-11">
                      <Pill>
                        <span dir="ltr">{s.level}</span>
                      </Pill>
                    </span>
                    <span className="col-span-2 flex flex-col gap-1 sm:flex-1">
                      <span
                        className="block h-1.5 overflow-hidden rounded-full bg-[rgb(20_20_40/0.07)]"
                        role="progressbar"
                        aria-label={copy.colProgress}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={pct}
                      >
                        <span className={`${styles.seg} block h-full rounded-full bg-gradient-to-r from-[#f7a6c2] to-[#d93a6f] rtl:bg-gradient-to-l`} style={{ width: `${pct}%` }} />
                      </span>
                      <span className="text-[10px] text-[#8e8e93] tabular-nums">
                        {pct}% · {s.levelDone}/{s.levelTotal}
                      </span>
                    </span>
                    <span className={`text-[12px] font-semibold sm:w-16 ${s.streak > 0 ? "text-[#b5400f]" : "text-[#8e8e93]"}`}>
                      <span className="text-[#8e8e93] sm:hidden">{copy.colStreak}: </span>
                      {s.streak > 0 ? plural(lang, s.streak, copy.counts.streak) : "—"}
                    </span>
                    <span className="text-end text-[12px] text-[#6e6e73] sm:w-24">{last}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}

// ---------- Agenda ----------

export function Agenda({ lang, today, upcoming, now }: { lang: Locale; today: TeacherLiveClass[]; upcoming: TeacherLiveClass[]; now: number }) {
  const copy = copyOf(lang);
  const showToday = today.length > 0;
  const items = showToday ? today : upcoming.slice(0, 3);
  return (
    <section className={`${styles.tile} backdrop-blur-[28px] backdrop-saturate-[1.8] col-span-12 flex flex-col gap-3.5 p-[22px] lg:col-span-5`} style={{ animationDelay: ".28s" }}>
      <TileHead title={showToday ? copy.agendaToday : copy.agendaNext}>
        {items.length > 0 ? <Pill>{plural(lang, items.length, copy.counts.events)}</Pill> : null}
      </TileHead>
      {items.length === 0 ? <p className="text-[14px] text-[#6e6e73]">{copy.agendaEmpty}</p> : null}
      {items.map((c) => {
        const running = Date.parse(c.starts_at) <= now && now < Date.parse(c.starts_at) + c.duration_min * 60_000;
        const past = Date.parse(c.starts_at) + c.duration_min * 60_000 < now;
        return (
          <Link key={c.id} href={`/${lang}/teacher/live?edit=${c.id}#form`} className={`flex items-stretch gap-3 ${past ? "opacity-55" : ""}`}>
            <span className={`w-14 shrink-0 pt-2.5 text-[12px] font-bold tabular-nums ${running ? "text-[#c72e63]" : "text-[#3a3a3c]"}`}>
              {showToday ? <LocalClock iso={c.starts_at} lang={lang} /> : <LocalTime iso={c.starts_at} lang={lang} />}
            </span>
            <span
              className={`flex min-w-0 flex-1 flex-col gap-0.5 rounded-[14px] border-s-4 px-3 py-2.5 transition-colors hover:bg-white ${running ? "border-[#d93a6f] bg-[rgb(217_58_111/0.14)]" : "border-[#5e5ce6] bg-white/75"}`}
            >
              <span className="truncate text-[14px] font-semibold">
                {c.title} · {copy.live}
              </span>
              <span className="text-[11px] text-[#6e6e73]">
                <MetaLine parts={[<span key="l" dir="ltr">{c.level}</span>, copy.minutes.replace("{n}", String(c.duration_min)), plural(lang, c.max_students, copy.counts.seats)]} />
              </span>
            </span>
          </Link>
        );
      })}
      <Link
        href={`/${lang}/teacher/live#form`}
        className={`${styles.btn} mt-auto flex h-[42px] items-center justify-center gap-1.5 rounded-full bg-[#1d1d1f] text-[13px] font-semibold text-white`}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="currentColor" d="M11 13H6q-.425 0-.712-.288T5 12t.288-.712T6 11h5V6q0-.425.288-.712T12 5t.713.288T13 6v5h5q.425 0 .713.288T19 12t-.288.713T18 13h-5v5q0 .425-.288.713T12 19t-.712-.288T11 18z" />
        </svg>
        {copy.schedule}
      </Link>
    </section>
  );
}

// ---------- Students who need a nudge ----------

export function NeedNudge({ lang, students, daysSince }: { lang: Locale; students: StudentWithPhoto[]; daysSince: (day: string) => number }) {
  const copy = copyOf(lang);
  return (
    <section className={`${styles.tile} backdrop-blur-[28px] backdrop-saturate-[1.8] col-span-12 flex flex-col gap-1.5 p-[22px] lg:col-span-6`} style={{ animationDelay: ".32s" }}>
      <TileHead title={copy.nudgeTitle}>{students.length > 0 ? <Pill tone="indigo">{plural(lang, students.length, copy.counts.pending)}</Pill> : null}</TileHead>
      {students.length > 0 ? (
        <p className="text-[12px] text-[#6e6e73]">{copy.nudgeHint}</p>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 py-6 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-[rgb(52_199_89/0.14)] text-[#1e8a4c]" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </span>
          <p className="max-w-[260px] text-[13px] text-[#6e6e73]">{copy.nudgeEmpty}</p>
        </div>
      )}
      <ul>
        {students.map((s) => (
          <li key={s.id} className="flex items-center gap-3 border-b border-[rgb(20_20_40/0.06)] py-2.5 last:border-0">
            <StudentBubble student={s} size={32} />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-[13px] font-semibold">{s.full_name || s.email}</span>
              <span className="text-[11px] text-[#6e6e73]">
                <span dir="ltr">{s.level}</span> · {s.lastActiveDay === null ? copy.never : relativeDay(lang, daysSince(s.lastActiveDay))}
              </span>
            </span>
            <WhatsappLink phone={s.phone} label={copy.whatsapp} message={copy.nudgeHello.replace("{name}", s.full_name || "")} />
            <Link
              href={`/${lang}/teacher/students/${s.id}`}
              className={`${styles.btn} inline-flex h-[30px] items-center rounded-full bg-[rgb(217_58_111/0.14)] px-3 text-[12px] font-semibold text-[#c72e63]`}
            >
              {copy.view}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ---------- Weekly activity chart ----------

const BAR_HEIGHT = 110;

export function WeeklyActivity({ lang, week, today }: { lang: Locale; week: { day: string; lessons: number }[]; today: string }) {
  const copy = copyOf(lang);
  const max = Math.max(...week.map((d) => d.lessons), 0);
  const best = max > 0 ? week.find((d) => d.lessons === max) : undefined;
  const narrow = new Intl.DateTimeFormat(INTL_LOCALE[lang], { weekday: lang === "ar" ? "short" : "narrow", timeZone: "UTC" });
  const long = new Intl.DateTimeFormat(INTL_LOCALE[lang], { weekday: "long", timeZone: "UTC" });
  const dayName = (day: string, f: Intl.DateTimeFormat) => f.format(new Date(`${day}T12:00:00Z`));
  return (
    <section className={`${styles.tile} backdrop-blur-[28px] backdrop-saturate-[1.8] col-span-12 flex flex-col gap-3.5 p-[22px] lg:col-span-6`} style={{ animationDelay: ".36s" }}>
      <TileHead title={copy.activityTitle}>
        <Pill tone="green">{copy.thisWeek}</Pill>
      </TileHead>
      <div className="flex items-end gap-2.5" role="img" aria-label={`${copy.activityCaption}: ${week.map((d) => `${dayName(d.day, long)} ${d.lessons}`).join(", ")}`}>
        {week.map((d, i) => {
          const isBest = best?.day === d.day;
          const h = max > 0 ? Math.max(Math.round((d.lessons / max) * BAR_HEIGHT), d.lessons > 0 ? 8 : 4) : 4;
          return (
            <div key={d.day} className="flex flex-1 flex-col items-center gap-1.5" aria-hidden="true">
              <span className={`text-[10px] font-semibold tabular-nums ${isBest ? "text-[#c72e63]" : "text-[#8e8e93]"}`}>{d.lessons}</span>
              <div className="flex w-full max-w-[34px] items-end" style={{ height: BAR_HEIGHT }}>
                <div
                  className={`${styles.bar} w-full rounded-[9px]`}
                  style={{
                    height: h,
                    animationDelay: `${0.3 + i * 0.06}s`,
                    background: isBest ? "linear-gradient(180deg,#F7A6C2,#D93A6F)" : "rgb(217 58 111 / 0.28)",
                    boxShadow: isBest ? "0 8px 16px -6px #D93A6F" : undefined,
                  }}
                />
              </div>
              <span className={`text-[11px] ${isBest || d.day === today ? "font-bold text-[#1d1d1f]" : "font-medium text-[#8e8e93]"}`}>{dayName(d.day, narrow)}</span>
            </div>
          );
        })}
      </div>
      <span className="text-[12px] text-[#6e6e73]">
        {max > 0 ? copy.activityCaption : copy.activityEmpty}
        {best ? ` · ${copy.bestDay.replace("{day}", dayName(best.day, long))}` : ""}
      </span>
    </section>
  );
}
