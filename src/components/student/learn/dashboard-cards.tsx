import Link from "next/link";
import { stickerSrc } from "@/config/avatars";
import type { DailyWord } from "@/config/words";
import type { Locale } from "@/i18n/config";
import type { StudentCopy } from "@/i18n/app/student-copy";
import { plural } from "@/i18n/plural";
import { ACHIEVEMENTS, WEEKLY_GOAL_DAYS, type Engagement } from "@/lib/student/engagement";
import { lessonTitle, type LessonRow } from "@/lib/student/queries";
import { SpeakButton } from "./speak-button";
import styles from "./learn.module.css";

type HomeCopy = StudentCopy["home"];

function Sticker({ name, size, className = "" }: { name: string; size: number; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- local SVG sticker
  return <img src={stickerSrc(name)} alt="" width={size} height={size} className={`${styles.sticker} ${className}`} />;
}

export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? ""));
}

const CARD = "rounded-[28px] bg-white p-5 ring-1 ring-rose-100 md:p-6";

export function StreakCard({ lang, copy, engagement }: { lang: Locale; copy: HomeCopy; engagement: Engagement }) {
  const studiedToday = engagement.activeToday;
  const hint = engagement.streak === 0 ? copy.streakZero : studiedToday ? copy.streakDone : copy.streakKeep;
  return (
    <section className={`${CARD} flex flex-col`}>
      <div className="flex items-center gap-3">
        <Sticker name="fire" size={44} className={engagement.streak > 0 ? "" : "opacity-40 grayscale"} />
        <p>
          <span className="block text-[30px] font-bold leading-none text-rose-900 tabular-nums">{engagement.streak}</span>
          <span className="text-[13px] text-muted">{plural(lang, engagement.streak, copy.streak)}</span>
        </p>
      </div>
      <ol className="mt-4 grid grid-cols-7 gap-1.5" aria-label={copy.weekGoal}>
        {engagement.week.map((active, i) => (
          <li key={i} className="flex flex-col items-center gap-1">
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-semibold ${
                active ? "bg-[#ff9a3c] text-white" : "bg-rose-50 text-subtle"
              }`}
            >
              {active ? "✓" : ""}
            </span>
            <span className="text-[11px] text-subtle">{copy.weekDays[i]}</span>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-[13px] text-muted">{hint}</p>
    </section>
  );
}

export function GoalCard({ copy, engagement }: { copy: HomeCopy; engagement: Engagement }) {
  const n = Math.min(engagement.activeThisWeek, WEEKLY_GOAL_DAYS);
  const r = 38;
  const c = 2 * Math.PI * r;
  const reached = n >= WEEKLY_GOAL_DAYS;
  return (
    <section className={`${CARD} flex items-center gap-4`}>
      <div className="relative h-24 w-24 shrink-0">
        <svg viewBox="0 0 96 96" className="h-24 w-24 -rotate-90" role="img" aria-label={fill(copy.weekGoalText, { n, goal: WEEKLY_GOAL_DAYS })}>
          <circle cx="48" cy="48" r={r} fill="none" stroke="var(--color-rose-50)" strokeWidth="10" />
          <circle
            cx="48"
            cy="48"
            r={r}
            fill="none"
            stroke={reached ? "var(--color-mint-ink)" : "var(--color-rose-500)"}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - n / WEEKLY_GOAL_DAYS)}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center">
          {reached ? <Sticker name="glowing-star" size={36} /> : <span className="text-[20px] font-bold text-rose-900 tabular-nums" dir="ltr">{n}/{WEEKLY_GOAL_DAYS}</span>}
        </span>
      </div>
      <div className="min-w-0">
        <h2 className="text-[15px] font-semibold text-rose-900">{copy.weekGoal}</h2>
        <p className="mt-1 text-[13.5px] text-muted">{fill(copy.weekGoalText, { n, goal: WEEKLY_GOAL_DAYS })}</p>
        <p className="mt-2 inline-flex rounded-full bg-rose-50 px-3 py-1 text-[12.5px] font-semibold text-rose-700 tabular-nums">
          {engagement.totalXp} {copy.xp}
        </p>
      </div>
    </section>
  );
}

export function ContinueCard({ lang, copy, lessons, next }: { lang: Locale; copy: HomeCopy; lessons: readonly LessonRow[]; next: LessonRow | null }) {
  const done = lessons.filter((l) => l.done).length;
  if (!next) {
    return (
      <section className={`${CARD} flex items-center gap-4 bg-mint/60 ring-mint`}>
        <Sticker name="ribbon" size={56} className={styles.float} />
        <div>
          <h2 className={`${styles.display} text-[20px]`}>{copy.allDoneTitle}</h2>
          <p className="mt-1 text-[14px] text-muted">{copy.allDoneText}</p>
        </div>
      </section>
    );
  }
  return (
    <Link
      href={`/${lang}/app/lessons/${next.id}`}
      className="group relative flex items-center gap-4 overflow-hidden rounded-[28px] bg-rose-900 p-5 text-white shadow-[0_18px_40px_-20px_rgba(94,22,49,0.7)] md:p-6"
    >
      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/10">
        <Sticker name={done === 0 ? "sparkles" : "open-book"} size={42} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[12.5px] uppercase tracking-[0.12em] text-rose-200">{done === 0 ? copy.startTitle : copy.continueTitle}</p>
        <p className="mt-1 truncate text-[19px] font-semibold">{lessonTitle(next, lang)}</p>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/15" role="progressbar" aria-valuemin={0} aria-valuemax={lessons.length} aria-valuenow={done}>
          <div className="h-full rounded-full bg-rose-300" style={{ width: `${lessons.length ? (done / lessons.length) * 100 : 0}%` }} />
        </div>
      </div>
      <span className="hidden h-11 shrink-0 items-center rounded-full bg-white px-5 text-[14px] font-semibold text-rose-900 transition group-hover:bg-rose-50 sm:inline-flex">
        {copy.go}
      </span>
    </Link>
  );
}

const PATH_STICKERS = ["sun", "hot-beverage", "croissant", "tulip", "guitar", "lemon", "teapot", "olive", "folding-hand-fan", "castle", "world-map", "camera"];

export function LevelPath({ lang, lessons, next, labels }: {
  lang: Locale;
  lessons: readonly LessonRow[];
  next: LessonRow | null;
  labels: { current: string; done: string; locked: string };
}) {
  return (
    <ol className={styles.path}>
      {lessons.map((lesson, i) => {
        const current = next?.id === lesson.id;
        const state = lesson.done ? "done" : current ? "current" : "locked";
        const cls = state === "done" ? styles.nodeDone : state === "current" ? `${styles.nodeCurrent} ${styles.pulse}` : styles.nodeLocked;
        const title = lessonTitle(lesson, lang);
        return (
          <li key={lesson.id} className={styles.stop}>
            <Link
              href={`/${lang}/app/lessons/${lesson.id}`}
              className="flex flex-col items-center gap-1.5 text-center"
              aria-label={`${title}: ${state === "done" ? labels.done : state === "current" ? labels.current : labels.locked}`}
              aria-current={current ? "step" : undefined}
            >
              {current ? (
                <span className="rounded-full bg-white px-3 py-1 text-[11.5px] font-semibold text-rose-700 shadow-sm ring-1 ring-rose-100">{labels.current}</span>
              ) : null}
              <span className={`${styles.node} ${cls}`}>
                <Sticker
                  name={lesson.done ? "check-mark-button" : PATH_STICKERS[i % PATH_STICKERS.length]}
                  size={current ? 44 : 36}
                  className={state === "locked" ? "opacity-45 grayscale" : ""}
                />
              </span>
              <span className={`max-w-[9rem] text-[12.5px] leading-tight ${state === "locked" ? "text-subtle" : "font-medium text-ink"}`}>{title}</span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

export function WordCard({ copy, word }: { copy: HomeCopy; word: DailyWord }) {
  return (
    <section className={`${CARD} relative overflow-hidden`}>
      <p className="text-[12.5px] font-semibold uppercase tracking-[0.12em] text-rose-500">{copy.word}</p>
      <div className="mt-3 flex items-center gap-3">
        <Sticker name={word.sticker} size={52} className={styles.float} />
        <div className="min-w-0 flex-1">
          <p className={`${styles.display} text-[24px]`} lang="es" dir="ltr">{word.es}</p>
          <p className="text-[17px] text-muted" lang="ar" dir="rtl">{word.ar}</p>
        </div>
        <SpeakButton text={word.es} label={copy.listen} />
      </div>
      <p className="mt-3 rounded-2xl bg-rose-50 px-3 py-2 text-[13.5px] italic text-rose-900" lang="es" dir="ltr">{word.example}</p>
    </section>
  );
}

export function AchievementsCard({ copy, names, engagement }: { copy: HomeCopy; names: StudentCopy["achievements"]; engagement: Engagement }) {
  return (
    <section className={CARD}>
      <h2 className="text-[15px] font-semibold text-rose-900">
        {copy.achievements} <span className="text-[13px] font-normal text-subtle tabular-nums">{engagement.earned.size}/{ACHIEVEMENTS.length}</span>
      </h2>
      <ul className="mt-4 grid grid-cols-5 gap-2">
        {ACHIEVEMENTS.map((a) => {
          const got = engagement.earned.has(a.code);
          return (
            <li key={a.code} className="flex flex-col items-center gap-1 text-center" title={got ? names[a.code] : `${names[a.code]} · ${copy.locked}`}>
              <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${got ? "bg-peach" : "bg-surface"}`}>
                <Sticker name={a.sticker} size={30} className={got ? "" : "opacity-30 grayscale"} />
              </span>
              <span className={`text-[10.5px] leading-tight ${got ? "text-ink" : "text-subtle"}`}>{names[a.code]}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
