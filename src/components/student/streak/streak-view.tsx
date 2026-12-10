import Link from "next/link";
import type { CSSProperties } from "react";
import type { Locale } from "@/i18n/config";
import { plural } from "@/i18n/plural";
import type { StreakCopy } from "@/i18n/app/streak-copy";
import type { Goal, StreakData } from "@/lib/student/streak";
import { leadingBlanks, STREAK_PERIODS, type StreakPeriod } from "@/lib/student/streak-math";
import { ArrowIcon, MascotFace, StreakIcon, type StreakIconName } from "./streak-icons";
import s from "./streak.module.css";

function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? ""));
}

const rise = (i: number): { className: string; style: CSSProperties } => ({ className: s.rise, style: { ["--i" as string]: i } });

const num = (n: number) => (
  <span dir="ltr" className="tabular-nums">
    {n}
  </span>
);

interface ViewProps {
  lang: Locale;
  copy: StreakCopy;
  data: StreakData;
  period: StreakPeriod;
}

export function StreakView({ lang, copy, data, period }: ViewProps) {
  return (
    <div className={s.page}>
      <div className={s.blob} aria-hidden="true" />
      <div className={s.inner}>
        <header {...rise(0)} className={`${s.rise} ${s.head}`}>
          <div>
            <p className={s.kicker}>{copy.kicker}</p>
            <h1 className={s.title}>{copy.title}</h1>
            <p className={s.subtitle}>{copy.subtitle}</p>
          </div>
          <PeriodSwitch lang={lang} copy={copy} period={period} />
        </header>

        <div className={s.layout}>
          <div className={s.main}>
            <Hero lang={lang} copy={copy} data={data} />
            <Stats copy={copy} data={data} period={period} />
            <section {...rise(3)} aria-labelledby="streak-goals">
              <h2 id="streak-goals" className={s.sectionTitle}>{copy.goalsTitle}</h2>
              <div className={s.goals}>
                {data.goals.map((goal, i) => (
                  <GoalCard key={goal.key} lang={lang} copy={copy} goal={goal} index={i} />
                ))}
              </div>
            </section>
          </div>

          <aside className={s.side}>
            <section {...rise(2)} className={`${s.rise} ${s.glass} ${s.card}`} aria-labelledby="streak-week">
              <WeekStrip copy={copy} data={data} />
              <MonthHeat lang={lang} copy={copy} data={data} />
            </section>
            <section {...rise(4)} className={`${s.rise} ${s.glass} ${s.tip}`}>
              <MascotFace />
              <div>
                <p className={s.tipKicker}>{copy.tip.kicker}</p>
                <p className={s.tipText}>{copy.tip.text}</p>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}

function PeriodSwitch({ lang, copy, period }: { lang: Locale; copy: StreakCopy; period: StreakPeriod }) {
  return (
    <nav aria-label={copy.periodsLabel} className={`${s.glass} ${s.segment}`}>
      {STREAK_PERIODS.map((p) => (
        <Link
          key={p}
          href={p === "week" ? `/${lang}/app/streak` : `/${lang}/app/streak?period=${p}`}
          aria-current={p === period ? "page" : undefined}
          scroll={false}
          replace
        >
          {copy.periods[p]}
        </Link>
      ))}
    </nav>
  );
}

function Hero({ lang, copy, data }: { lang: Locale; copy: StreakCopy; data: StreakData }) {
  const lit = data.streak > 0;
  const record = fill(copy.hero.record, { record: plural(lang, data.record, copy.days) });
  const line = data.activeToday
    ? copy.hero.doneToday
    : fill(copy.hero.studyToReach, { next: plural(lang, data.streak + 1, copy.days) });
  return (
    <section {...rise(1)} className={`${s.rise} ${s.hero}`}>
      <StreakIcon name="flame" className={s.heroFlame} />
      <div className={s.heroRow}>
        <span className={s.flameBadge}>
          <StreakIcon name="flame" size={34} />
        </span>
        <div className={s.heroText}>
          <p className={s.heroKicker}>{lit ? copy.hero.onKicker : copy.hero.offKicker}</p>
          <p className={s.bigNumber}>{lit ? plural(lang, data.streak, copy.daysInARow) : copy.hero.zeroTitle}</p>
          <p className={s.heroLine}>
            {lit ? line : copy.hero.zeroLine}
            {data.record > 0 ? <span className="whitespace-nowrap"> · {record}</span> : null}
          </p>
        </div>
        <Link href={data.nextLessonHref} className={s.cta}>
          {copy.hero.cta}
          <ArrowIcon className={s.flip} />
        </Link>
      </div>
    </section>
  );
}

interface StatProps {
  icon: StreakIconName;
  tint: string;
  bg: string;
  value: React.ReactNode;
  label: string;
}

function Stat({ icon, tint, bg, value, label }: StatProps) {
  return (
    <div className={`${s.glass} ${s.stat}`}>
      <span className={s.statIcon} style={{ color: tint, background: bg }}>
        <StreakIcon name={icon} />
      </span>
      <div className="min-w-0">
        <p className={s.statValue}>{value}</p>
        <p className={s.statLabel}>{label}</p>
      </div>
    </div>
  );
}

function Stats({ copy, data, period }: { copy: StreakCopy; data: StreakData; period: StreakPeriod }) {
  const days =
    period === "week" ? (
      <span dir="ltr" className="tabular-nums">{data.activeThisWeek}/{data.weeklyGoal}</span>
    ) : (
      num(data.stats.activeDays)
    );
  const daysLabel = period === "week" ? copy.stats.weekGoal : period === "month" ? copy.stats.monthDays : copy.stats.allDays;
  return (
    <div {...rise(2)} className={`${s.rise} ${s.stats}`}>
      <Stat icon="flame" tint="#ff6a2b" bg="#fff1e8" value={num(data.streak)} label={copy.stats.streak} />
      <Stat icon="flag" tint="#d93a6f" bg="#fdeaf1" value={days} label={daysLabel} />
      <Stat icon="bolt" tint="#c98500" bg="#fff6df" value={num(data.stats.xp)} label={copy.stats.xp[period]} />
    </div>
  );
}

const GOAL_STYLE: Record<Goal["key"], { icon: StreakIconName; color: string; from: string }> = {
  days: { icon: "flame", color: "#FF6A2B", from: "#FFA466" },
  xp: { icon: "star", color: "#F5A623", from: "#FFCF6B" },
  unit: { icon: "book", color: "#D93A6F", from: "#F27BA3" },
  review: { icon: "cards", color: "#12A66E", from: "#4FD39F" },
  challenge: { icon: "trophy", color: "#7C5CE0", from: "#A98DF5" },
};

function goalTitle(lang: Locale, copy: StreakCopy, goal: Goal): string {
  switch (goal.key) {
    case "days":
      return plural(lang, goal.total, copy.goals.days);
    case "xp":
      return plural(lang, goal.total, copy.goals.xp);
    case "unit":
      return fill(goal.scope === "level" ? copy.goals.level : copy.goals.unit, { name: goal.name ?? "" });
    case "review":
      return copy.goals.review;
    case "challenge":
      return plural(lang, goal.total, copy.goals.challenge);
  }
}

function goalSub(copy: StreakCopy, goal: Goal): string {
  const template = goal.key === "unit" ? copy.goals.unitSub : goal.key === "review" ? copy.goals.reviewSub : copy.goals.of;
  return fill(template, { done: Math.min(goal.done, goal.total), total: goal.total });
}

function GoalCard({ lang, copy, goal, index }: { lang: Locale; copy: StreakCopy; goal: Goal; index: number }) {
  const style = GOAL_STYLE[goal.key];
  const pct = goal.total > 0 ? Math.min(100, Math.round((goal.done / goal.total) * 100)) : 0;
  const complete = pct >= 100;
  return (
    <Link href={goal.href} {...rise(3 + index)} className={`${s.rise} ${s.glass} ${s.goal}`}>
      <div className={s.goalTop}>
        <span className={s.goalIcon} style={{ background: `linear-gradient(145deg, ${style.from}, ${style.color})` }}>
          <StreakIcon name={style.icon} />
        </span>
        <div className="min-w-0">
          <p className={s.goalTitle}>{goalTitle(lang, copy, goal)}</p>
          <p className={s.goalSub}>
            <span dir="auto">{goalSub(copy, goal)}</span>
            {complete ? <span style={{ color: style.color, fontWeight: 700 }}> · {copy.goals.done}</span> : null}
          </p>
        </div>
      </div>
      <div
        className={s.bar}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={goal.total}
        aria-valuenow={Math.min(goal.done, goal.total)}
        aria-label={goalTitle(lang, copy, goal)}
      >
        <div className={s.barFill} style={{ ["--p" as string]: `${pct}%`, ["--c" as string]: style.color, ["--i" as string]: index }} />
      </div>
    </Link>
  );
}

function WeekStrip({ copy, data }: { copy: StreakCopy; data: StreakData }) {
  const todayIndex = data.week.findIndex((d) => d.day === data.today);
  const pct = Math.min(100, Math.round((data.activeThisWeek / data.weeklyGoal) * 100));
  const line =
    data.activeThisWeek >= data.weeklyGoal
      ? copy.week.goalReached
      : data.activeToday
        ? copy.week.litToday
        : fill(copy.week.studyToday, { day: copy.week.dayNames[todayIndex] ?? "" });
  return (
    <>
      <div className={s.cardHead}>
        <h2 id="streak-week" className={s.sectionTitle}>{copy.week.title}</h2>
        <span className={s.badge}>{fill(copy.week.badge, { done: data.activeThisWeek, total: data.weeklyGoal })}</span>
      </div>
      <ol className={s.days}>
        {data.week.map((d, i) => {
          const isToday = i === todayIndex;
          const future = i > todayIndex;
          const state = d.active ? copy.week.studied : future ? copy.week.upcoming : copy.week.notStudied;
          const cls = d.active ? s.dayOn : isToday ? s.dayToday : s.dayOff;
          return (
            <li key={d.day} aria-label={`${copy.week.dayNames[i]}: ${isToday ? `${copy.week.today}, ` : ""}${state}`}>
              <span className={s.dayLabel} aria-hidden="true">{copy.week.days[i]}</span>
              <span className={`${s.day} ${cls}`} aria-hidden="true">
                {d.active ? <StreakIcon name="flame" size={18} className={isToday ? s.flicker : undefined} /> : isToday ? copy.week.today : null}
              </span>
            </li>
          );
        })}
      </ol>
      <div className={s.bar} aria-hidden="true">
        <div className={s.barFill} style={{ ["--p" as string]: `${pct}%` }} />
      </div>
      <p className={s.weekLine}>{line}</p>
    </>
  );
}

const LEVEL_CLASS = [s.l0, s.l1, s.l2, s.l3];

function MonthHeat({ lang, copy, data }: { lang: Locale; copy: StreakCopy; data: StreakData }) {
  const first = data.heatmap[0]?.day ?? data.today;
  const monthName = new Intl.DateTimeFormat(lang === "ar" ? "ar" : "es", { month: "long", timeZone: "UTC" }).format(new Date(`${first}T12:00:00Z`));
  const title = lang === "es" ? monthName.charAt(0).toUpperCase() + monthName.slice(1) : monthName;
  const dateFmt = new Intl.DateTimeFormat(lang === "ar" ? "ar" : "es", { day: "numeric", month: "long", timeZone: "UTC" });
  return (
    <div className={s.monthHead}>
      <h3 className={s.monthName}>{title}</h3>
      <div className={s.heat} role="list" aria-label={fill(copy.month.label, { month: title })}>
        {Array.from({ length: leadingBlanks(first) }, (_, i) => (
          <span key={`b${i}`} aria-hidden="true" />
        ))}
        {data.heatmap.map((c) => (
          <span
            key={c.day}
            role="listitem"
            title={`${dateFmt.format(new Date(`${c.day}T12:00:00Z`))} · ${c.xp} XP`}
            aria-label={`${dateFmt.format(new Date(`${c.day}T12:00:00Z`))}: ${c.xp} XP`}
            className={`${s.cell} ${c.level === null ? s.future : LEVEL_CLASS[c.level]} ${c.day === data.today ? s.cellToday : ""}`}
          />
        ))}
      </div>
      <div className={s.legend} aria-hidden="true">
        <span>{copy.month.less}</span>
        {LEVEL_CLASS.map((cls) => (
          <span key={cls} className={`${s.cell} ${cls}`} />
        ))}
        <span>{copy.month.more}</span>
      </div>
    </div>
  );
}
