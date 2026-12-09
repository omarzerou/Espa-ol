"use client";
import Link from "next/link";
import { useCallback, useEffect, useState, useTransition } from "react";
import { StickerBurst } from "@/components/student/learn/celebration";
import type { Locale } from "@/i18n/config";
import { PRACTICE_COPY } from "@/i18n/app/practice-copy";
import { questionWeight, type Game, type Question } from "@/lib/practice/build";
import { finishPractice, type PracticeResult } from "@/lib/student/practice-actions";
import styles from "./practice.module.css";
import { FlashView, MatchView, OrderView, PickView, Spoken } from "./views";

interface PracticeRunnerProps {
  lang: Locale;
  mode: "lesson" | "challenge" | "review";
  game?: Game;
  title: string;
  questions: Question[];
  exitHref: string;
  exitLabel: string;
  seed: number;
}

type Phase = "answer" | "feedback" | "done";

const fill = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ""));
const normalize = (s: string) => s.toLowerCase().replace(/[¿?¡!.,;:]/g, "").replace(/\s+/g, " ").trim();

/** The word a question is about (for the review list), if any. */
function wordOf(q: Question): { es: string; ar: string } | null {
  if (q.kind === "flash") return q.word;
  if (q.kind === "pick") return q.word ?? null;
  return null;
}

// Runs one practice session: one question at a time, a check, feedback, then the result screen.
export function PracticeRunner({ lang, mode, game, title, questions, exitHref, exitLabel, seed }: PracticeRunnerProps) {
  const copy = PRACTICE_COPY[lang];
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("answer");
  const [selected, setSelected] = useState<string | null>(null);
  const [chosen, setChosen] = useState<number[]>([]);
  const [lastRight, setLastRight] = useState(false);
  const [score, setScore] = useState(0);
  const [missed, setMissed] = useState<{ es: string; ar: string }[]>([]);
  const [right, setRight] = useState<string[]>([]);
  const [result, setResult] = useState<PracticeResult | null>(null);
  const [pending, startTransition] = useTransition();

  const total = questions.reduce((sum, q) => sum + questionWeight(q), 0);
  const q = questions[index];

  const finish = useCallback(
    (finalScore: number, finalMissed: { es: string; ar: string }[], finalRight: string[]) => {
      setPhase("done");
      startTransition(async () => {
        try {
          setResult(await finishPractice({ lang, mode, game, correct: finalScore, total, missed: finalMissed.map((m) => m.es), right: finalRight }));
        } catch {
          setResult({ ok: false, xp: 0, streak: 0 });
        }
      });
    },
    [lang, mode, game, total],
  );

  const advance = useCallback(
    (nextScore: number, nextMissed: { es: string; ar: string }[], nextRight: string[]) => {
      setSelected(null);
      setChosen([]);
      if (index + 1 >= questions.length) {
        finish(nextScore, nextMissed, nextRight);
      } else {
        setIndex(index + 1);
        setPhase("answer");
      }
    },
    [index, questions.length, finish],
  );

  const record = useCallback(
    (gained: number, wrongWords: { es: string; ar: string }[], rightWord?: string) => {
      const nextMissed = [...missed, ...wrongWords.filter((w) => !missed.some((m) => m.es === w.es))];
      const nextRight = rightWord && !right.includes(rightWord) ? [...right, rightWord] : right;
      setScore(score + gained);
      setMissed(nextMissed);
      setRight(nextRight);
      return { nextScore: score + gained, nextMissed, nextRight };
    },
    [missed, right, score],
  );

  const check = useCallback(() => {
    if (!q || phase !== "answer") return;
    let ok = false;
    if (q.kind === "pick") {
      if (!selected) return;
      ok = selected === q.answer;
    } else if (q.kind === "order") {
      if (chosen.length === 0) return;
      ok = normalize(chosen.map((i) => q.tiles[i]).join(" ")) === normalize(q.es);
    } else return;
    const word = wordOf(q);
    record(ok ? 1 : 0, !ok && word ? [word] : [], ok && word ? word.es : undefined);
    setLastRight(ok);
    setPhase("feedback");
  }, [q, phase, selected, chosen, record]);

  const next = useCallback(() => advance(score, missed, right), [advance, score, missed, right]);

  // Keyboard: 1-4 pick an option, Enter checks or continues.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase === "done" || !q) return;
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA"].includes(target.tagName)) return;
      if (e.key === "Enter") {
        e.preventDefault();
        if (phase === "answer") check();
        else next();
      } else if (phase === "answer" && q.kind === "pick" && /^[1-9]$/.test(e.key)) {
        const option = q.options[Number(e.key) - 1];
        if (option) setSelected(option);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, q, check, next]);

  if (questions.length === 0) {
    return <p className="py-16 text-center text-subtle">{copy.noGames}</p>;
  }
  if (phase === "done") {
    return <ResultScreen lang={lang} score={score} total={total} missed={missed} result={result} pending={pending} exitHref={exitHref} exitLabel={exitLabel} mode={mode} />;
  }

  const progress = ((index + (phase === "feedback" ? 1 : 0)) / questions.length) * 100;
  const canCheck = (q.kind === "pick" && selected !== null) || (q.kind === "order" && chosen.length > 0);
  const correctText = q.kind === "pick" ? q.answer : q.kind === "order" ? q.es : "";

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-9rem)] max-w-2xl flex-col">
      <header className="flex items-center gap-3 py-2">
        <Link href={exitHref} aria-label={copy.close} className="flex size-10 shrink-0 items-center justify-center rounded-full text-[20px] text-subtle hover:bg-rose-50 hover:text-rose-700">✕</Link>
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-rose-100" role="progressbar" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={index}>
          <div className={`h-full rounded-full ${styles.progress}`} style={{ width: `${Math.max(progress, 4)}%` }} />
        </div>
        <span className="shrink-0 text-[12.5px] text-subtle tabular-nums">{fill(copy.question, { n: index + 1, total: questions.length })}</span>
      </header>
      <h1 className="mt-4 text-[13px] font-semibold tracking-wide text-rose-700 uppercase">{title}</h1>

      <main className="flex-1 py-6" key={index}>
        {q.kind === "pick" ? <PickView q={q} copy={copy} selected={selected} onSelect={setSelected} revealed={phase === "feedback"} /> : null}
        {q.kind === "order" ? <OrderView q={q} copy={copy} chosen={chosen} onChange={setChosen} revealed={phase === "feedback"} /> : null}
        {q.kind === "flash" ? (
          <FlashView
            q={q}
            copy={copy}
            onGrade={(knew) => {
              const r = record(knew ? 1 : 0, knew ? [] : [q.word], knew ? q.word.es : undefined);
              advance(r.nextScore, r.nextMissed, r.nextRight);
            }}
          />
        ) : null}
        {q.kind === "match" ? (
          <MatchView
            q={q}
            copy={copy}
            seed={seed + index}
            onDone={(wrongEs) => {
              const wrongWords = q.pairs.filter((p) => wrongEs.includes(p.es));
              record(q.pairs.length - wrongWords.length, wrongWords);
              setLastRight(wrongWords.length === 0);
              setPhase("feedback");
            }}
          />
        ) : null}
      </main>

      {q.kind === "flash" ? null : phase === "answer" ? (
        <footer className="sticky bottom-0 -mx-4 border-t border-rose-100 bg-canvas/95 px-4 py-4 backdrop-blur md:mx-0 md:rounded-3xl md:border-0">
          {q.kind === "match" ? null : (
            <div className="flex gap-3">
              <button type="button" onClick={() => { const w = wordOf(q); record(0, w ? [w] : []); setLastRight(false); setPhase("feedback"); }} className="rounded-2xl px-4 py-3.5 text-[15px] font-semibold text-subtle ring-1 ring-rose-200 hover:bg-rose-50">
                {copy.skip}
              </button>
              <button type="button" onClick={check} disabled={!canCheck} className="flex-1 rounded-2xl border-b-4 border-rose-800 bg-rose-600 px-5 py-3.5 text-[16px] font-bold text-white transition-colors hover:bg-rose-700 disabled:border-rose-200 disabled:bg-rose-200">
                {copy.check}
              </button>
            </div>
          )}
        </footer>
      ) : (
        <footer role="status" className={`sticky bottom-0 -mx-4 px-4 py-4 md:mx-0 md:rounded-3xl ${styles.sheet} ${lastRight ? "bg-mint" : "bg-rose-50 ring-1 ring-rose-200"}`}>
          <div className="flex flex-wrap items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element -- local SVG sticker */}
            <img src={`/stickers/${lastRight ? "sparkles" : "hot-beverage"}.svg`} alt="" width={40} height={40} className={styles.pop} />
            <div className="min-w-0 flex-1">
              <p className={`text-[17px] font-bold ${lastRight ? "text-mint-ink" : "text-rose-800"}`}>{lastRight ? copy.correct : copy.wrong}</p>
              {!lastRight && correctText ? (
                <p className="text-[16px] font-semibold text-ink">{/[\u0600-\u06ff]/.test(correctText) ? <span dir="rtl" lang="ar">{correctText}</span> : <Spoken text={correctText} label={copy.listenAgain} />}</p>
              ) : null}
            </div>
            <button type="button" onClick={next} autoFocus className={`w-full rounded-2xl border-b-4 px-6 py-3.5 text-[16px] font-bold text-white sm:w-auto ${lastRight ? "border-mint-ink bg-[#2f9d78] hover:bg-[#278a69]" : "border-rose-800 bg-rose-600 hover:bg-rose-700"}`}>
              {copy.next}
            </button>
          </div>
        </footer>
      )}
    </div>
  );
}

interface ResultScreenProps {
  lang: Locale;
  score: number;
  total: number;
  missed: { es: string; ar: string }[];
  result: PracticeResult | null;
  pending: boolean;
  exitHref: string;
  exitLabel: string;
  mode: PracticeRunnerProps["mode"];
}

function ResultScreen({ lang, score, total, missed, result, pending, exitHref, exitLabel, mode }: ResultScreenProps) {
  const copy = PRACTICE_COPY[lang];
  const ratio = total ? score / total : 0;
  const sticker = ratio === 1 ? "glowing-star" : ratio >= 0.6 ? "tulip" : "hot-beverage";
  return (
    <div className="relative mx-auto max-w-md py-10 text-center">
      {ratio >= 0.6 ? <StickerBurst /> : null}
      {/* eslint-disable-next-line @next/next/no-img-element -- local SVG sticker */}
      <img src={`/stickers/${sticker}.svg`} alt="" width={96} height={96} className={`mx-auto ${styles.pop}`} />
      <h1 className="mt-4 text-[28px] font-bold text-rose-900">{copy.doneTitle}</h1>
      <p className="mt-1 text-[15px] text-muted">{fill(copy.doneText, { correct: score, total })}</p>
      {ratio === 1 ? <p className="mt-1 text-[14px] font-semibold text-mint-ink">{copy.perfect}</p> : null}

      <div className="mt-6 grid grid-cols-2 gap-3" aria-live="polite">
        <div className="rounded-3xl bg-white p-4 ring-1 ring-rose-100">
          <p className="text-[24px] font-bold text-rose-700 tabular-nums">{pending || !result ? "…" : result.ok ? fill(copy.xp, { xp: result.xp }) : "—"}</p>
          {result?.ok && result.xp === 0 && mode === "challenge" ? <p className="text-[12px] text-subtle">{copy.noXp}</p> : null}
        </div>
        <div className="rounded-3xl bg-white p-4 ring-1 ring-rose-100">
          <p className="text-[24px] font-bold text-[#ff7a1a] tabular-nums">🔥 {result?.ok ? result.streak : "…"}</p>
          <p className="text-[12px] text-subtle">{copy.streak}</p>
        </div>
      </div>
      {result && !result.ok && !pending ? <p role="alert" className="mt-3 text-[13px] text-rose-800">{copy.saveError}</p> : null}

      {missed.length > 0 ? (
        <section className="mt-6 rounded-3xl bg-white p-5 text-start ring-1 ring-rose-100">
          <h2 className="text-[15px] font-semibold text-rose-900">{copy.mistakes}</h2>
          {mode !== "review" ? <p className="text-[12.5px] text-subtle">{copy.mistakesHint}</p> : null}
          <ul className="mt-3 divide-y divide-rose-100">
            {missed.map((w) => (
              <li key={w.es} className="flex items-center justify-between gap-3 py-2">
                <Spoken text={w.es} label={copy.listenAgain} className="text-[15px] font-semibold text-ink" />
                <span className="text-[15px] text-muted" dir="rtl" lang="ar">{w.ar}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="mt-6 flex flex-col gap-2">
        <Link href={exitHref} className="rounded-2xl border-b-4 border-rose-800 bg-rose-600 px-6 py-3.5 text-[16px] font-bold text-white hover:bg-rose-700">{exitLabel}</Link>
      </div>
    </div>
  );
}
