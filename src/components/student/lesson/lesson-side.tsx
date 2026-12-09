import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { StudentCopy } from "@/i18n/app/student-copy";
import type { LessonVideoCopy } from "@/i18n/app/lesson-video-copy";
import { Icon } from "@/components/app-shell/icons";
import { fill } from "@/components/student/learn/dashboard-cards";
import { setLessonDone } from "@/lib/student/actions";
import { lessonTitle, type LessonRow } from "@/lib/student/queries";
import styles from "./lesson.module.css";

// Right column of the lesson page: the lessons of the level (the data has no chapters inside a
// lesson, so the "contents" are the level's lessons) and the "when you finish" card.

export const LESSON_TILE =
  "rounded-[26px] bg-white/60 ring-1 ring-white/80 backdrop-blur-2xl backdrop-saturate-150 shadow-[0_1px_2px_rgb(20_20_40/0.04),0_14px_34px_-18px_rgb(120_40_80/0.25)]";

interface ContentsCardProps {
  lang: Locale;
  lessons: readonly LessonRow[];
  currentId: string;
  v: LessonVideoCopy;
  doneLabel: string;
}

export function ContentsCard({ lang, lessons, currentId, v, doneLabel }: ContentsCardProps) {
  const doneCount = lessons.filter((l) => l.done).length;
  const percent = lessons.length ? (doneCount / lessons.length) * 100 : 0;
  return (
    <section className={`${LESSON_TILE} ${styles.rise} flex flex-col gap-2.5 p-5`} style={{ animationDelay: "100ms" }} aria-labelledby="lesson-contents">
      <div className="flex items-center justify-between gap-2">
        <h2 id="lesson-contents" className="text-[15px] font-semibold text-ink">{v.contents}</h2>
        <span className="text-[12px] text-muted tabular-nums">{fill(v.contentsProgress, { done: doneCount, total: lessons.length })}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-black/[0.07]" role="progressbar" aria-valuemin={0} aria-valuemax={lessons.length} aria-valuenow={doneCount} aria-label={v.contents}>
        <div className={`${styles.fill} h-full rounded-full bg-gradient-to-r from-rose-300 to-rose-500 rtl:bg-gradient-to-l`} style={{ width: `${percent}%` }} />
      </div>
      <ol className="-mx-1 mt-1 max-h-[26rem] space-y-0.5 overflow-y-auto px-1 [scrollbar-width:thin]">
        {lessons.map((l) => {
          const current = l.id === currentId;
          return (
            <li key={l.id}>
              <Link
                href={`/${lang}/app/lessons/${l.id}`}
                aria-current={current ? "page" : undefined}
                className={`flex items-center gap-3 rounded-[14px] p-2.5 transition-colors ${current ? "bg-rose-500/15" : "hover:bg-black/[0.04]"}`}
              >
                <span
                  className={`flex size-[30px] shrink-0 items-center justify-center rounded-full text-[12px] font-bold ${
                    current ? "bg-rose-500 text-white" : l.done ? "bg-[#34c759] text-white" : "bg-black/[0.06] text-[#8e8e93]"
                  }`}
                >
                  {l.done && !current ? <Icon name="check" className="size-4" /> : current ? <Icon name="play" className="size-3.5 fill-current" /> : l.sort}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block truncate text-[13px] ${current ? "font-bold text-rose-700" : "font-medium text-ink"}`}>{lessonTitle(l, lang)}</span>
                  {l.done ? <span className="block text-[11px] text-[#8e8e93]">{doneLabel}</span> : null}
                </span>
                {current ? <span className={`${styles.blink} size-2 shrink-0 rounded-full bg-rose-500`} aria-hidden="true" /> : null}
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

interface FinishCardProps {
  lang: Locale;
  lesson: LessonRow;
  next?: LessonRow;
  gameCount: number;
  pdfUrl?: string;
  v: LessonVideoCopy;
  t: StudentCopy["lessons"];
  practiceHref: string;
  lessonsHref: string;
}

function Arrow() {
  return <Icon name="arrow" className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none rtl:-scale-x-100 rtl:group-hover:-translate-x-1" />;
}

const DARK_BUTTON =
  "group flex h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#1d1d1f] px-5 text-[14px] font-semibold text-white transition hover:scale-[1.02] active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:scale-100";
const SOFT_BUTTON =
  "group flex h-[42px] w-full items-center justify-center gap-2 rounded-full bg-white/70 px-5 text-[13.5px] font-semibold text-ink ring-1 ring-black/[0.07] transition hover:bg-white motion-reduce:transition-none";

export function FinishCard({ lang, lesson, next, gameCount, pdfUrl, v, t, practiceHref, lessonsHref }: FinishCardProps) {
  const forward = next ? (
    <Link href={`/${lang}/app/lessons/${next.id}`} className={lesson.done ? DARK_BUTTON : SOFT_BUTTON}>
      {v.nextLesson} <Arrow />
    </Link>
  ) : (
    <Link href={lessonsHref} className={lesson.done ? DARK_BUTTON : SOFT_BUTTON}>
      {v.lastLesson} <Arrow />
    </Link>
  );
  const heading = (
    <>
      <span className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-[#5e5ce6]/12 text-[#5e5ce6]">
        <Icon name="target" className="size-6" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[14px] font-semibold text-ink">{v.finishTitle}</span>
        <span className="block text-[12px] text-muted">{gameCount > 0 ? fill(v.finishGames, { n: gameCount }) : v.finishNoGames}</span>
      </span>
    </>
  );
  return (
    <section className={`${LESSON_TILE} ${styles.rise} flex flex-col gap-3 p-5`} style={{ animationDelay: "160ms" }}>
      {gameCount > 0 ? (
        <Link href={practiceHref} scroll={false} className="group -m-1.5 flex items-center gap-3 rounded-2xl p-1.5 transition-colors hover:bg-black/[0.04]">
          {heading}
          <Arrow />
        </Link>
      ) : (
        <div className="flex items-center gap-3">{heading}</div>
      )}

      {lesson.done ? forward : null}
      <form action={setLessonDone}>
        <input type="hidden" name="lang" value={lang} />
        <input type="hidden" name="lessonId" value={lesson.id} />
        <input type="hidden" name="done" value={lesson.done ? "false" : "true"} />
        {lesson.done ? (
          <button type="submit" className="flex w-full items-center justify-center py-1 text-[12.5px] font-medium text-muted underline-offset-4 hover:text-rose-700 hover:underline">
            {t.markUndone}
          </button>
        ) : (
          <button type="submit" className={DARK_BUTTON}>
            <Icon name="check" className="size-[18px]" /> {t.markDone}
          </button>
        )}
      </form>
      {lesson.done ? null : forward}

      {pdfUrl ? (
        <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-1.5 text-[12.5px] font-semibold text-rose-700 hover:underline">
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="currentColor" d="M12 15.6q-.2 0-.375-.062t-.325-.213l-3.6-3.6q-.3-.3-.288-.7t.288-.7q.3-.3.713-.312t.712.287L11 12.15V5q0-.425.288-.712T12 4t.713.288T13 5v7.15l1.875-1.875q.3-.3.713-.288t.712.313q.275.3.288.7t-.288.7l-3.6 3.6q-.15.15-.325.213T12 15.6M6 20q-.825 0-1.412-.587T4 18v-2q0-.425.288-.712T5 15t.713.288T6 16v2h12v-2q0-.425.288-.712T19 15t.713.288T20 16v2q0 .825-.587 1.413T18 20z" />
          </svg>
          {v.downloadPdf}
        </a>
      ) : null}
    </section>
  );
}
