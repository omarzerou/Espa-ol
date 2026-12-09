import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { Icon } from "@/components/app-shell/icons";
import type { DailyWord } from "@/config/words";
import type { Locale } from "@/i18n/config";
import type { StudentCopy } from "@/i18n/app/student-copy";
import { plural } from "@/i18n/plural";
import { ACHIEVEMENTS, WEEKLY_GOAL_DAYS, type Engagement } from "@/lib/student/engagement";
import { lessonTitle, type LessonRow } from "@/lib/student/queries";
import { ExpandableWord, MagicCard, NumberTicker } from "./magic";
import { SpeakButton } from "./speak-button";
import styles from "./learn.module.css";
import magic from "./magic.module.css";

type HomeCopy = StudentCopy["home"];

export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? ""));
}

/** White card with a hairline ring and a soft shadow: the base of every tile on the home page. */
/** Frosted glass: translucent white, strong blur, thin white edge and a soft rose shadow. */
export const TILE = "rounded-[28px] bg-white/55 p-5 ring-1 ring-white/80 backdrop-blur-2xl backdrop-saturate-150 shadow-[inset_0_1px_0_rgb(255_255_255/0.8),0_16px_40px_-22px_rgb(190_24_93/0.35)] md:p-6";

/** Delay index for the staggered entrance. */
export const rise = (i: number): { className: string; style: CSSProperties } => ({ className: magic.rise, style: { ["--i" as string]: i } });

interface RingProps {
  value: number;
  max: number;
  size: number;
  stroke: number;
  color?: string;
  label: string;
  children?: ReactNode;
}

/** Ring that draws itself up to value/max (after Magic UI's AnimatedCircularProgressBar). */
export function ProgressRing({ value, max, size, stroke, color = "var(--color-rose-500)", label, children }: RingProps) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const ratio = max > 0 ? Math.min(1, value / max) : 0;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} className="-rotate-90" width={size} height={size} role="img" aria-label={label}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-rose-100)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - ratio)}
          className={ratio > 0 ? magic.ring : ""}
          style={{ ["--circ" as string]: circ }}
        />
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</span>
    </div>
  );
}

/** Small round icon chip used at the top of tiles. */
function Chip({ children, tone = "rose" }: { children: ReactNode; tone?: "rose" | "dark" | "mint" }) {
  const tones = { rose: "bg-rose-50 text-rose-600", dark: "bg-white/10 text-white", mint: "bg-mint text-mint-ink" } as const;
  return <span className={`flex size-10 shrink-0 items-center justify-center rounded-2xl ${tones[tone]}`}>{children}</span>;
}

export function StreakTile({ lang, copy, engagement }: { lang: Locale; copy: HomeCopy; engagement: Engagement }) {
  const hint = engagement.streak === 0 ? copy.streakZero : engagement.activeToday ? copy.streakDone : copy.streakKeep;
  return (
    <MagicCard className={`${TILE} col-span-2`}>
      <div className="flex items-center gap-3">
        <span className={`text-[34px] leading-none ${engagement.streak > 0 ? "" : "opacity-40 grayscale"}`} aria-hidden="true">🔥</span>
        <p className="min-w-0">
          <NumberTicker value={engagement.streak} className="block text-[34px] font-semibold leading-none tracking-tight text-rose-950" />
          <span className="text-[13px] text-muted">{plural(lang, engagement.streak, copy.streak)}</span>
        </p>
        <p className="ms-auto text-end text-[12.5px] text-subtle">{fill(copy.weekGoalText, { n: Math.min(engagement.activeThisWeek, WEEKLY_GOAL_DAYS), goal: WEEKLY_GOAL_DAYS })}</p>
      </div>
      <ol className="mt-5 grid grid-cols-7 gap-1.5" aria-label={copy.weekGoal}>
        {engagement.week.map((active, i) => (
          <li key={i} className="flex flex-col items-center gap-1.5">
            <span className={`flex h-8 w-full max-w-10 items-center justify-center rounded-xl ${active ? "bg-gradient-to-b from-rose-500 to-rose-600 text-white shadow-[0_6px_14px_-6px_rgb(225_29_72/0.6)]" : "bg-rose-50 text-transparent"}`}>
              <Icon name="check" className="h-4 w-4" />
            </span>
            <span className="text-[11px] text-subtle">{copy.weekDays[i]}</span>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-[13px] text-muted">{hint}</p>
    </MagicCard>
  );
}

export function StatTile({ icon, value, label }: { icon: Parameters<typeof Icon>[0]["name"]; value: number; label: string }) {
  return (
    <MagicCard className={`${TILE} flex flex-col justify-between gap-4`}>
      <Chip><Icon name={icon} className="h-5 w-5" /></Chip>
      <p>
        <NumberTicker value={value} className="block text-[30px] font-semibold leading-none tracking-tight text-rose-950" />
        <span className="mt-1 block text-[13px] text-muted">{label}</span>
      </p>
    </MagicCard>
  );
}

export function ContinueCard({ lang, copy, lessons, next }: { lang: Locale; copy: HomeCopy; lessons: readonly LessonRow[]; next: LessonRow | null }) {
  const done = lessons.filter((l) => l.done).length;
  if (!next) {
    return (
      <section className={`${TILE} flex items-center gap-4 bg-mint/60`}>
        <Chip tone="mint"><Icon name="medal" className="h-5 w-5" /></Chip>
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
      className="group relative block overflow-hidden rounded-[28px] bg-[radial-gradient(120%_140%_at_100%_0%,#be185d_0%,transparent_55%),linear-gradient(135deg,#4c0519,#881337)] p-5 text-white shadow-[0_24px_48px_-24px_rgb(76_5_25/0.8)] md:p-7"
    >
      <span aria-hidden="true" className="pointer-events-none absolute -end-10 -top-16 size-56 rounded-full bg-rose-400/20 blur-3xl" />
      <div className="relative flex items-center gap-4 md:gap-5">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-white text-rose-800 shadow-lg transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none md:size-16">
          <Icon name="play" className="h-6 w-6 translate-x-0.5 fill-current" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-rose-200">{done === 0 ? copy.startTitle : copy.continueTitle}</p>
          <p className="mt-1 truncate text-[20px] font-semibold tracking-tight md:text-[22px]">{lessonTitle(next, lang)}</p>
          <div className="mt-3 flex items-center gap-3">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/15" role="progressbar" aria-valuemin={0} aria-valuemax={lessons.length} aria-valuenow={done}>
              <div className="h-full rounded-full bg-gradient-to-r from-rose-300 to-white" style={{ width: `${lessons.length ? (done / lessons.length) * 100 : 0}%` }} />
            </div>
            <span className="text-[12.5px] tabular-nums text-rose-100" dir="ltr">{done}/{lessons.length}</span>
          </div>
        </div>
        <span className="hidden h-11 shrink-0 items-center gap-2 rounded-full bg-white/10 px-5 text-[14px] font-semibold ring-1 ring-white/20 backdrop-blur transition group-hover:bg-white group-hover:text-rose-900 sm:inline-flex">
          {copy.go}
          <Icon name="arrow" className="h-4 w-4 rtl:-scale-x-100" />
        </span>
      </div>
    </Link>
  );
}

const STATE_ICON = { done: "check", current: "play", locked: "lock" } as const;

export function LevelPath({ lang, lessons, next, labels }: {
  lang: Locale;
  lessons: readonly LessonRow[];
  next: LessonRow | null;
  labels: { current: string; done: string; locked: string };
}) {
  return (
    <ol className={styles.path}>
      {lessons.map((lesson) => {
        const current = next?.id === lesson.id;
        const state = lesson.done ? "done" : current ? "current" : "locked";
        const cls = state === "done" ? styles.nodeDone : state === "current" ? `${styles.nodeCurrent} ${styles.pulse}` : styles.nodeLocked;
        const tone = state === "done" ? "text-mint-ink" : state === "current" ? "text-white" : "text-rose-950/30";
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
              <span className={`${styles.node} ${cls} ${tone}`}>
                <Icon name={STATE_ICON[state]} className={`${current ? "h-8 w-8 translate-x-0.5 fill-current" : "h-7 w-7"}`} />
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
    <MagicCard className={TILE}>
      <ExpandableWord
        es={word.es}
        ar={word.ar}
        example={word.example}
        exampleAr={word.exampleAr}
        labels={{ title: copy.word, more: copy.wordMore, less: copy.wordLess }}
        speak={<SpeakButton text={word.es} label={copy.listen} className="h-12 w-12" />}
      />
    </MagicCard>
  );
}

export function AchievementsCard({ copy, names, engagement }: { copy: HomeCopy; names: StudentCopy["achievements"]; engagement: Engagement }) {
  return (
    <section className={TILE}>
      <h2 className="flex items-baseline justify-between text-[15px] font-semibold text-rose-950">
        {copy.achievements} <span className="text-[13px] font-normal text-subtle tabular-nums" dir="ltr">{engagement.earned.size}/{ACHIEVEMENTS.length}</span>
      </h2>
      <ul className="mt-4 grid grid-cols-5 gap-x-2 gap-y-3">
        {ACHIEVEMENTS.map((a) => {
          const got = engagement.earned.has(a.code);
          return (
            <li key={a.code} className="flex flex-col items-center gap-1.5 text-center" title={got ? names[a.code] : `${names[a.code]} · ${copy.locked}`}>
              <span className={`flex size-11 items-center justify-center rounded-full ${got ? "bg-gradient-to-br from-rose-500 to-orange-400 text-white shadow-[0_8px_18px_-8px_rgb(225_29_72/0.7)]" : "bg-rose-50 text-rose-950/25"}`}>
                <Icon name={a.icon} className="h-5 w-5" />
              </span>
              <span className={`text-[10.5px] leading-tight ${got ? "text-ink" : "text-subtle"}`}>{names[a.code]}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
