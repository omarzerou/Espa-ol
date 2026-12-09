import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { Icon, type IconName } from "@/components/app-shell/icons";
import type { Locale } from "@/i18n/config";
import type { StudentCopy } from "@/i18n/app/student-copy";
import { lessonTitle, type LessonRow } from "@/lib/student/queries";
import { fill } from "./dashboard-cards";
import s from "./home-v2.module.css";

// Student home, "V2 simple" design: greeting with the progress pill, the "pick up where you
// left off" card and the level as a winding road of lessons that ends in a trophy.

type HomeCopy = StudentCopy["home"];

export const V2_TILE = `${s.tile} ${s.lift}`;
export const V2_GLASS = s.glass;

/** Entrance animation with a delay in seconds. */
export function enter(delay: number): { className: string; style: CSSProperties } {
  return { className: s.enter, style: { animationDelay: `${delay}s` } };
}

/** Soft pastel gradient with three blurred blobs, fixed behind the whole page. */
export function HomeBackdrop() {
  return (
    <div aria-hidden="true" className={s.backdrop}>
      <span className={s.blob} style={{ insetInlineStart: -140, top: 160, width: 520, height: 520, opacity: 0.55, background: "radial-gradient(circle,#F7A6C2 0%,rgba(255,255,255,0) 70%)" }} />
      <span className={s.blob} style={{ insetInlineEnd: -120, top: -100, width: 600, height: 600, opacity: 0.5, background: "radial-gradient(circle,#C9B6F2 0%,rgba(255,255,255,0) 70%)" }} />
      <span className={s.blob} style={{ insetInlineEnd: 200, bottom: -160, width: 560, height: 560, opacity: 0.6, background: "radial-gradient(circle,#FFC9A8 0%,rgba(255,255,255,0) 70%)" }} />
    </div>
  );
}

/** Pill with a small ring: "Your progress · 3/10 lessons completed". */
export function ProgressPill({ done, total, title, text }: { done: number; total: number; title: string; text: string }) {
  const circ = 2 * Math.PI * 20;
  const ratio = total > 0 ? Math.min(1, done / total) : 0;
  return (
    <div className={`${s.glass} flex items-center gap-3 self-start rounded-full py-2 ps-2 pe-[22px]`}>
      <div className="relative size-[52px] shrink-0">
        <svg width="52" height="52" viewBox="0 0 48 48" role="img" aria-label={`${title}: ${done}/${total}`}>
          <circle cx="24" cy="24" r="20" fill="none" stroke="rgba(217,58,111,.14)" strokeWidth="5" />
          <circle cx="24" cy="24" r="20" fill="none" stroke="#D93A6F" strokeWidth="5" strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - ratio)} transform="rotate(-90 24 24)" />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-[12px] font-bold tabular-nums" dir="ltr">{Math.round(ratio * 100)}%</span>
      </div>
      <div className="flex flex-col leading-tight">
        <span className="text-[13px] font-semibold text-[#1d1d1f]">{title}</span>
        <span className="text-[12px] text-[#6e6e73]"><span dir="ltr" className="tabular-nums">{done}/{total}</span> {text}</span>
      </div>
    </div>
  );
}

/** "Pick up where you left off": the next lesson, with the level progress bar. */
export function ResumeCard({ lang, copy, lessons, next }: { lang: Locale; copy: HomeCopy; lessons: readonly LessonRow[]; next: LessonRow }) {
  const done = lessons.filter((l) => l.done).length;
  const index = lessons.findIndex((l) => l.id === next.id) + 1;
  const pct = lessons.length ? (done / lessons.length) * 100 : 0;
  const href = `/${lang}/app/lessons/${next.id}`;
  const title = lessonTitle(next, lang);
  return (
    <section className={`${V2_TILE} flex flex-wrap items-center gap-4 p-3.5 sm:flex-nowrap sm:gap-[18px] sm:px-4`}>
      <Link href={href} aria-label={title} className={`${s.btn} ${s.thumb} relative flex h-[64px] w-[104px] shrink-0 items-center justify-center overflow-hidden rounded-[16px] sm:h-[84px] sm:w-[150px] sm:rounded-[18px]`}>
        <span className={`${s.pulse} flex size-[36px] items-center justify-center rounded-full bg-white sm:size-[42px]`}>
          <Icon name="play" className="h-5 w-5 translate-x-px fill-current text-[#4A1026] rtl:-scale-x-100 sm:h-6 sm:w-6" />
        </span>
        <span className="absolute bottom-0 start-0 h-[3px] bg-[#D93A6F]" style={{ width: `${pct}%` }} />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#C72E63]">{done === 0 ? copy.startTitle : copy.continueTitle}</span>
        <span className="truncate text-[18px] font-bold leading-tight tracking-[-0.02em] text-[#1d1d1f] sm:text-[22px]">
          {fill(copy.lessonN, { n: index })} · {title}
        </span>
        <div className="flex items-center gap-2.5">
          <div className="h-[5px] max-w-[340px] flex-1 overflow-hidden rounded-full bg-[rgba(20,20,40,.08)]" role="progressbar" aria-valuemin={0} aria-valuemax={lessons.length} aria-valuenow={done}>
            <div className={`${s.seg} h-full rounded-full bg-gradient-to-r from-[#F7A6C2] to-[#D93A6F] rtl:bg-gradient-to-l`} style={{ width: `${pct}%` }} />
          </div>
          <span className="shrink-0 text-[12px] text-[#6e6e73]">{fill(copy.pathCount, { done, total: lessons.length })}</span>
        </div>
      </div>
      <Link href={href} className={`${s.btn} ${s.go} inline-flex h-12 w-full shrink-0 items-center justify-center gap-2 rounded-full bg-[#1d1d1f] px-[22px] text-[14px] font-semibold text-white sm:w-auto`}>
        <Icon name="play" className="h-4 w-4 fill-current rtl:-scale-x-100" />
        {done === 0 ? copy.startCta : copy.continueCta}
        <span className={s.arrow} aria-hidden="true">→</span>
      </Link>
    </section>
  );
}

// ---------- The road ----------

const ROAD_WIDTH = 300;
const ROAD_TOP = 98;
const ROAD_STEP = 112;
const SWING = 78;
const TROPHY_GAP = 130;

/** Bilingual phrases that float beside the road (decoration). */
const PHRASES = [
  { es: "¡Hola!", ar: "مرحبا" },
  { es: "¿Qué tal?", ar: "كيف حالك؟" },
  { es: "Me llamo…", ar: "اسمي…" },
  { es: "uno, dos, tres", ar: "واحد، اثنان، ثلاثة" },
  { es: "rojo · azul", ar: "أحمر · أزرق" },
  { es: "¡Buen provecho!", ar: "بالهناء والشفاء" },
] as const;

const TWINKLES = [
  { start: "10%", top: 170, delay: 0 }, { start: "86%", top: 120, delay: 0.8 }, { start: "16%", top: 820, delay: 1.6 },
  { start: "88%", top: 560, delay: 2.2 }, { start: "6%", top: 1260, delay: 0.4 }, { start: "90%", top: 1180, delay: 1.1 },
] as const;

type NodeState = "done" | "current" | "upNext" | "locked";

const NODE_LOOK: Record<NodeState, { bg: string; shadow: string; icon: IconName; iconColor: string }> = {
  done: { bg: "linear-gradient(180deg,#6FD6A8,#2FA878)", shadow: "0 7px 0 #23865F", icon: "check", iconColor: "#fff" },
  current: { bg: "linear-gradient(180deg,#FF6B9A,#D93A6F)", shadow: "0 7px 0 #B02A58", icon: "play", iconColor: "#fff" },
  upNext: { bg: "linear-gradient(180deg,#7AA2FF,#4C6FE0)", shadow: "0 7px 0 #3753B5", icon: "book", iconColor: "#fff" },
  locked: { bg: "linear-gradient(180deg,#EFE9EE,#E2D9E0)", shadow: "0 6px 0 #CFC3CC", icon: "book", iconColor: "#B7AAB4" },
};

/** x of stop i, swinging left and right; mirrored for right-to-left. */
function stopX(i: number, rtl: boolean): number {
  const x = ROAD_WIDTH / 2 + Math.round(SWING * Math.sin(i * 0.8));
  return rtl ? ROAD_WIDTH - x : x;
}

function roadPath(points: readonly { x: number; y: number }[]): string {
  return points.reduce((d, p, i) => {
    if (i === 0) return `M${p.x} ${p.y}`;
    const prev = points[i - 1];
    const mid = (p.y - prev.y) / 2;
    return `${d} C${prev.x} ${prev.y + mid} ${p.x} ${p.y - mid} ${p.x} ${p.y}`;
  }, "");
}

function stateOf(lesson: LessonRow, index: number, currentIndex: number): NodeState {
  if (lesson.done) return "done";
  if (index === currentIndex) return "current";
  if (index === currentIndex + 1) return "upNext";
  return "locked";
}

interface RoadProps {
  lang: Locale;
  copy: HomeCopy;
  lockedLabel: string;
  doneLabel: string;
  currentLabel: string;
  level: string;
  lessons: readonly LessonRow[];
  next: LessonRow | null;
}

export function LessonRoad({ lang, copy, lockedLabel, doneLabel, currentLabel, level, lessons, next }: RoadProps) {
  const rtl = lang === "ar";
  const done = lessons.filter((l) => l.done).length;
  const currentIndex = next ? lessons.findIndex((l) => l.id === next.id) : -1;
  const stops = lessons.map((_, i) => ({ x: stopX(i, rtl), y: ROAD_TOP + i * ROAD_STEP }));
  const trophy = { x: ROAD_WIDTH / 2 + (rtl ? 10 : -10), y: ROAD_TOP + (lessons.length - 1) * ROAD_STEP + TROPHY_GAP };
  const height = trophy.y + 90;
  const left = lessons.length - done;
  const subLabel: Record<NodeState, string> = { done: doneLabel, current: done === 0 ? "" : currentLabel, upNext: copy.upNext, locked: "" };

  return (
    <div className="relative">
      <RoadDecor height={height} cheer={copy.cheer} />
      <div className="relative mx-auto" style={{ width: ROAD_WIDTH, height }}>
        <svg width={ROAD_WIDTH} height={height} viewBox={`0 0 ${ROAD_WIDTH} ${height}`} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-visible">
          <defs>
            <linearGradient id="road-fade" x1="0" y1={ROAD_TOP} x2="0" y2={trophy.y} gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#D93A6F" stopOpacity=".55" />
              <stop offset=".6" stopColor="#B9A3C9" stopOpacity=".45" />
              <stop offset="1" stopColor="#E0A800" stopOpacity=".8" />
            </linearGradient>
          </defs>
          <path d={roadPath([...stops, trophy])} fill="none" stroke="rgba(255,255,255,.75)" strokeWidth="26" strokeLinecap="round" />
          <path d={roadPath([...stops, trophy])} fill="none" stroke="url(#road-fade)" strokeWidth="3" strokeLinecap="round" className={s.flowLine} />
        </svg>
        <ol>
          {lessons.map((lesson, i) => {
            const state = stateOf(lesson, i, currentIndex);
            const title = lessonTitle(lesson, lang);
            const label = state === "current" && done === 0 ? copy.startHere : currentLabel;
            return (
              <li key={lesson.id} className="absolute flex -translate-x-1/2 flex-col items-center" style={{ left: stops[i].x, top: stops[i].y - (state === "current" ? 39 : 33) }}>
                <div className={`${s.enter} flex flex-col items-center`} style={{ animationDelay: `${0.15 + i * 0.07}s` }}>
                  {state === "current" ? <HereTag label={label} side={done === 0 ? "top" : stops[i].x > ROAD_WIDTH / 2 ? "left" : "right"} /> : null}
                  <RoadNode href={`/${lang}/app/lessons/${lesson.id}`} state={state} label={`${title}: ${state === "done" ? doneLabel : state === "current" ? currentLabel : state === "upNext" ? copy.upNext : lockedLabel}`} current={state === "current"} />
                  <span className={`mt-3 max-w-[11rem] truncate text-[12px] leading-[15px] ${state === "current" ? "font-bold text-[#1d1d1f]" : state === "locked" ? "font-medium text-[#8E8E93]" : "font-semibold text-[#3a3a3c]"}`}>{title}</span>
                  <span className={`text-[10px] ${state === "current" ? "font-semibold text-[#C72E63]" : "text-[#8E8E93]"}`}>
                    {state === "current" ? fill(copy.lessonN, { n: i + 1 }) : subLabel[state]}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
        <div className="absolute flex -translate-x-1/2 flex-col items-center text-center" style={{ left: trophy.x, top: trophy.y - 42 }}>
          <div className={`${s.shine} flex size-[84px] -rotate-6 items-center justify-center rounded-[26px] bg-[linear-gradient(160deg,#FFE58A,#F5B400)] shadow-[0_6px_0_#C98F00,0_16px_30px_-10px_rgba(245,180,0,.7)]`}>
            <Icon name="trophy" className="h-11 w-11 text-white" />
          </div>
          <span className="mt-3 text-[13px] font-bold text-[#8A6500]">{fill(left === 0 ? copy.goalDone : copy.goalTitle, { level })}</span>
          <span className="text-[10px] text-[#8E8E93]">{left === 0 ? "" : left <= 2 ? copy.goalAlmost : fill(copy.goalLeft, { n: left })}</span>
        </div>
      </div>
    </div>
  );
}

const TAG_SIDE = {
  top: { box: "bottom-full mb-3 left-1/2 -translate-x-1/2", tip: "left-1/2 top-full -ml-1.5 border-t-[#1d1d1f]" },
  left: { box: "right-full top-[22px] mr-3", tip: "left-full top-1/2 -mt-1.5 border-l-[#1d1d1f]" },
  right: { box: "left-full top-[22px] ml-3", tip: "right-full top-1/2 -mt-1.5 border-r-[#1d1d1f]" },
} as const;

/** "Start here!" / "You are here" tag: above the first lesson, beside any other so it never covers the previous label. */
function HereTag({ label, side }: { label: string; side: keyof typeof TAG_SIDE }) {
  return (
    <span className={`absolute z-10 ${TAG_SIDE[side].box}`}>
      <span className={`${s.bob} relative block whitespace-nowrap rounded-xl bg-[#1d1d1f] px-3 py-1.5 text-[12px] font-bold text-white shadow-[0_8px_18px_-8px_rgba(0,0,0,.5)]`}>
        {label}
        <span className={`absolute border-[6px] border-transparent ${TAG_SIDE[side].tip}`} />
      </span>
    </span>
  );
}

function RoadNode({ href, state, label, current }: { href: string; state: NodeState; label: string; current: boolean }) {
  const look = NODE_LOOK[state];
  const size = current ? 78 : 66;
  return (
    <Link
      href={href}
      aria-label={label}
      aria-current={current ? "step" : undefined}
      className={`${s.node} relative flex items-center justify-center rounded-full`}
      style={{ width: size, height: size, background: look.bg, boxShadow: look.shadow }}
    >
      {current ? <span aria-hidden="true" className={`${s.pulse} absolute inset-0 rounded-full`} /> : null}
      <span aria-hidden="true" className={s.shineSpot} />
      <Icon name={look.icon} className={`${current ? "h-10 w-10 translate-x-0.5 fill-current rtl:-scale-x-100" : "h-8 w-8"}`} />
      {state === "locked" ? (
        <span aria-hidden="true" className="absolute -bottom-1 -end-1 flex size-6 items-center justify-center rounded-full bg-white shadow-[0_2px_6px_rgba(0,0,0,.15)]">
          <Icon name="lock" className="h-3.5 w-3.5 text-[#A89AA5]" />
        </span>
      ) : null}
    </Link>
  );
}

/** Floating phrases, twinkling stars and the peeking mascot. Only where there is room beside the road. */
function RoadDecor({ height, cheer }: { height: number; cheer: string }) {
  const bubbles = PHRASES.map((p, i) => ({ ...p, top: 40 + i * 215, start: i % 2 === 0, delay: (i * 0.6) % 1.8 })).filter((b) => b.top < height - 160);
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden sm:block lg:hidden xl:block">
      {bubbles.map((b) => (
        <Bubble key={b.es} top={b.top} start={b.start} delay={b.delay}>
          <span className="text-[13px] font-bold text-[#3a3a3c]" lang="es" dir="ltr">{b.es}</span>
          <span className="text-[12px] text-[#8E8E93]" lang="ar" dir="rtl">{b.ar}</span>
        </Bubble>
      ))}
      {TWINKLES.filter((t) => t.top < height - 40).map((t) => (
        <span key={`${t.start}-${t.top}`} className={s.twinkle} style={{ insetInlineStart: t.start, top: t.top, animationDelay: `${t.delay}s` }}>
          <Icon name="sparkle" className="h-[18px] w-[18px] fill-current text-[#F5B400]" />
        </span>
      ))}
      <div className={`${s.peek} absolute flex flex-col items-center gap-1.5`} style={{ insetInlineEnd: 26, top: 312 }}>
        <div className="flex h-[30px] w-[46px] items-center justify-center gap-2 rounded-[15px] bg-[#1d1d1f] shadow-[0_8px_16px_-8px_rgba(0,0,0,.5)]">
          <span className={`${s.blink} size-[7px] rounded-full bg-white`} />
          <span className={`${s.blink} size-[7px] rounded-full bg-white`} />
        </div>
        <span className="rounded-full bg-[rgba(217,58,111,.14)] px-2 py-[3px] text-[11px] font-semibold text-[#C72E63]">{cheer}</span>
      </div>
    </div>
  );
}

function Bubble({ top, start, delay, children }: { top: number; start: boolean; delay: number; children: ReactNode }) {
  return (
    <div
      className={`${s.drift} absolute flex flex-col gap-px border border-[rgba(217,58,111,.15)] bg-white/80 px-3 py-2 shadow-[0_10px_24px_-16px_rgba(120,40,80,.5)] ${start ? "rounded-[16px_16px_16px_4px] rtl:rounded-[16px_16px_4px_16px]" : "rounded-[16px_16px_4px_16px] rtl:rounded-[16px_16px_16px_4px]"}`}
      style={{ top, animationDelay: `${delay}s`, ...(start ? { insetInlineStart: 18 } : { insetInlineEnd: 18 }) }}
    >
      {children}
    </div>
  );
}
