"use client";
import { useEffect, useMemo, useState } from "react";
import type { PracticeCopy } from "@/i18n/app/practice-copy";
import type { Question } from "@/lib/practice/build";
import { useSpeaker } from "@/lib/practice/speech";
import styles from "./practice.module.css";

// The question screens of the practice games. They only show and collect answers; the runner
// decides what is right, counts points and moves on.

type PickQ = Extract<Question, { kind: "pick" }>;
type OrderQ = Extract<Question, { kind: "order" }>;
type MatchQ = Extract<Question, { kind: "match" }>;
type FlashQ = Extract<Question, { kind: "flash" }>;

const ARABIC = /[\u0600-\u06ff]/;
const textProps = (text: string) => (ARABIC.test(text) ? { dir: "rtl" as const, lang: "ar" } : { dir: "ltr" as const, lang: "es" });

const OPTION = "w-full rounded-2xl border-b-4 px-4 py-3.5 text-start text-[16px] font-semibold ring-1 transition-colors disabled:cursor-default";
const OPTION_IDLE = "border-rose-200 bg-white text-ink ring-rose-200 hover:bg-rose-50";
const OPTION_SELECTED = "border-rose-400 bg-rose-50 text-rose-900 ring-2 ring-rose-500";
const OPTION_RIGHT = "border-mint-ink/40 bg-mint text-mint-ink ring-mint-ink/40";
const OPTION_WRONG = "border-rose-300 bg-rose-50 text-rose-800 ring-rose-400 line-through decoration-rose-400/60";

function SpeakerIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={`${className} rtl:-scale-x-100`} aria-hidden="true">
      <path d="M11 5 6 9H3v6h3l5 4V5Zm4.5 3.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
    </svg>
  );
}

/** Spanish text with a small speaker button next to it (where speech works). */
export function Spoken({ text, label, className = "" }: { text: string; label: string; className?: string }) {
  const { speak: speakSpanish, canSpeak } = useSpeaker();
  const supported = canSpeak(text);
  return (
    <span className={`inline-flex items-center gap-2 ${className}`} dir="ltr" lang="es">
      {supported ? (
        <button type="button" onClick={() => speakSpanish(text)} aria-label={`${label}: ${text}`} className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-rose-700 ring-1 ring-rose-200 hover:bg-rose-50">
          <SpeakerIcon className="h-5 w-5" />
        </button>
      ) : null}
      {text}
    </span>
  );
}

interface PickViewProps {
  q: PickQ;
  copy: PracticeCopy;
  selected: string | null;
  onSelect: (option: string) => void;
  /** After checking: colour the right answer and the wrong pick. */
  revealed: boolean;
}

export function PickView({ q, copy, selected, onSelect, revealed }: PickViewProps) {
  const { speak: speakSpanish, canSpeak } = useSpeaker();
  const listen = q.listen && canSpeak(q.prompt);
  useEffect(() => {
    if (listen) speakSpanish(q.prompt);
  }, [listen, q.prompt, speakSpanish]);

  return (
    <div className="flex flex-col gap-6">
      {listen ? (
        <div className="flex items-center justify-center gap-3 py-2">
          <button type="button" onClick={() => speakSpanish(q.prompt)} aria-label={copy.listenAgain} className={`flex size-24 items-center justify-center rounded-[28px] bg-rose-600 text-white shadow-[0_10px_30px_-12px_rgb(225_29_72/0.7)] hover:bg-rose-700 ${styles.pop}`}>
            <SpeakerIcon className="h-10 w-10" />
          </button>
          <button type="button" onClick={() => speakSpanish(q.prompt, 0.55)} aria-label={copy.slower} className="flex size-14 items-center justify-center rounded-2xl bg-white text-[13px] font-semibold text-rose-700 ring-1 ring-rose-200 hover:bg-rose-50">
            🐢
          </button>
        </div>
      ) : (
        <PromptText q={q} selected={selected} speakLabel={copy.listenAgain} />
      )}
      <ul className="grid gap-2.5 sm:grid-cols-2">
        {q.options.map((option, i) => {
          const isRight = option === q.answer;
          const tone = revealed ? (isRight ? OPTION_RIGHT : option === selected ? OPTION_WRONG : `${OPTION_IDLE} opacity-60`) : option === selected ? OPTION_SELECTED : OPTION_IDLE;
          return (
            <li key={option}>
              <button type="button" disabled={revealed} aria-pressed={option === selected} onClick={() => onSelect(option)} className={`${OPTION} ${tone} flex items-center gap-3`}>
                <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-[12px] text-rose-700 ring-1 ring-rose-100">{i + 1}</span>
                <span {...textProps(option)}>{option}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function PromptText({ q, selected, speakLabel }: { q: PickQ; selected: string | null; speakLabel: string }) {
  if (q.gap) {
    const [before, after] = q.prompt.split("___");
    return (
      <p className="text-center text-[24px] leading-relaxed font-semibold text-ink" {...textProps(q.prompt)}>
        {before}
        <span className="mx-1 inline-block min-w-20 border-b-2 border-dashed border-rose-400 px-2 text-rose-700">{selected ?? "\u00a0"}</span>
        {after}
      </p>
    );
  }
  return (
    <p className={`text-center font-semibold text-ink ${q.prompt.length > 28 ? "text-[22px]" : "text-[32px]"}`} {...textProps(q.prompt)}>
      {q.promptLang === "es" ? <Spoken text={q.prompt} label={speakLabel} /> : q.prompt}
    </p>
  );
}

interface FlashViewProps {
  q: FlashQ;
  copy: PracticeCopy;
  onGrade: (knew: boolean) => void;
}

export function FlashView({ q, copy, onGrade }: FlashViewProps) {
  const [flipped, setFlipped] = useState(false);
  return (
    <div className="flex flex-col items-center gap-6">
      <div className={`${styles.flipScene} w-full max-w-sm`}>
        <button type="button" onClick={() => setFlipped((f) => !f)} aria-label={copy.flip} className={`${styles.flipCard} ${flipped ? styles.flipped : ""} block h-64 w-full`}>
          <span className={`${styles.face} flex flex-col items-center justify-center gap-3 rounded-[32px] bg-white p-6 shadow-[0_18px_40px_-24px_rgb(136_19_55/0.45)] ring-1 ring-rose-100`}>
            <span className="text-[34px] font-bold text-rose-900" dir="ltr" lang="es">{q.word.es}</span>
            <span className="text-[13px] text-subtle">{copy.flip} ↻</span>
          </span>
          <span className={`${styles.face} ${styles.back} flex flex-col items-center justify-center gap-3 rounded-[32px] bg-gradient-to-br from-rose-50 to-peach p-6 ring-1 ring-rose-100`}>
            <span className="text-[34px] font-bold text-rose-900" dir="rtl" lang="ar">{q.word.ar}</span>
            <span className="text-[15px] text-muted" dir="ltr" lang="es">{q.word.es}</span>
          </span>
        </button>
      </div>
      <Spoken text={q.word.es} label={copy.listenAgain} className="text-[14px] text-muted" />
      <div className={`grid w-full max-w-sm grid-cols-2 gap-3 ${flipped ? "" : "invisible"}`}>
        <button type="button" onClick={() => onGrade(false)} className={`${OPTION} ${OPTION_IDLE} text-center`}>{copy.again}</button>
        <button type="button" onClick={() => onGrade(true)} className={`${OPTION} ${OPTION_RIGHT} text-center`}>{copy.know}</button>
      </div>
    </div>
  );
}

interface OrderViewProps {
  q: OrderQ;
  copy: PracticeCopy;
  /** Indexes into q.tiles, in the order chosen. */
  chosen: number[];
  onChange: (chosen: number[]) => void;
  revealed: boolean;
}

export function OrderView({ q, copy, chosen, onChange, revealed }: OrderViewProps) {
  const tile = "rounded-xl border-b-4 border-rose-200 bg-white px-3.5 py-2 text-[16px] font-semibold text-ink ring-1 ring-rose-200 transition-colors hover:bg-rose-50 disabled:opacity-100";
  return (
    <div className="flex flex-col gap-6">
      <p className="text-center text-[20px] font-semibold text-ink" dir="rtl" lang="ar">{q.ar}</p>
      <div className="min-h-[64px] rounded-2xl border-2 border-dashed border-rose-200 bg-white/60 p-3" dir="ltr" aria-label={copy.tapToBuild}>
        <div className="flex flex-wrap gap-2">
          {chosen.map((ti, pos) => (
            <button key={`${ti}-${pos}`} type="button" disabled={revealed} onClick={() => onChange(chosen.filter((_, p) => p !== pos))} className={`${tile} ${styles.pop}`} lang="es">
              {q.tiles[ti]}
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap justify-center gap-2" dir="ltr">
        {q.tiles.map((word, ti) => {
          const used = chosen.includes(ti);
          return (
            <button key={ti} type="button" disabled={used || revealed} onClick={() => onChange([...chosen, ti])} className={`${tile} ${used ? "invisible" : ""}`} lang="es">
              {word}
            </button>
          );
        })}
      </div>
      {chosen.length === 0 ? <p className="text-center text-[13px] text-subtle">{copy.tapToBuild}</p> : null}
    </div>
  );
}

interface MatchViewProps {
  q: MatchQ;
  copy: PracticeCopy;
  /** Called once every pair is found, with the Spanish words that had a wrong try. */
  onDone: (missed: string[]) => void;
  seed: number;
}

export function MatchView({ q, copy, onDone, seed }: MatchViewProps) {
  const right = useMemo(() => {
    const items = q.pairs.map((p) => p.ar);
    // Different order from the left column (rotate by a seed-based step).
    const step = 1 + (seed % Math.max(1, items.length - 1));
    return items.map((_, i) => items[(i + step) % items.length]);
  }, [q.pairs, seed]);
  const [pickedEs, setPickedEs] = useState<string | null>(null);
  const [pickedAr, setPickedAr] = useState<string | null>(null);
  const [found, setFound] = useState<string[]>([]);
  const [missed, setMissed] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string | null>(null);

  const tryPair = (es: string | null, ar: string | null) => {
    if (!es || !ar) return;
    const pair = q.pairs.find((p) => p.es === es);
    if (pair?.ar === ar) {
      const next = [...found, es];
      setFound(next);
      setPickedEs(null);
      setPickedAr(null);
      if (next.length === q.pairs.length) onDone(missed);
    } else {
      setMissed((m) => (m.includes(es) ? m : [...m, es]));
      setWrong(`${es}|${ar}`);
      setPickedEs(null);
      setPickedAr(null);
      window.setTimeout(() => setWrong(null), 450);
    }
  };

  const cell = (active: boolean, done: boolean, shaking: boolean) =>
    `${OPTION} text-center ${done ? "invisible" : active ? OPTION_SELECTED : OPTION_IDLE} ${shaking ? `${styles.shake} !bg-rose-100 !ring-rose-400` : ""}`;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-center text-[13.5px] text-subtle">{copy.matchHint}</p>
      <div className="grid grid-cols-2 gap-3">
        <ul className="grid gap-2.5" dir="ltr">
          {q.pairs.map((p) => (
            <li key={p.es}>
              <button type="button" lang="es" aria-pressed={pickedEs === p.es} onClick={() => { setPickedEs(p.es); tryPair(p.es, pickedAr); }} className={cell(pickedEs === p.es, found.includes(p.es), wrong?.startsWith(`${p.es}|`) ?? false)}>
                {p.es}
              </button>
            </li>
          ))}
        </ul>
        <ul className="grid gap-2.5" dir="rtl">
          {right.map((ar, i) => {
            const owner = q.pairs.find((p) => p.ar === ar);
            return (
              <li key={`${ar}-${i}`}>
                <button type="button" lang="ar" aria-pressed={pickedAr === ar} onClick={() => { setPickedAr(ar); tryPair(pickedEs, ar); }} className={cell(pickedAr === ar, !!owner && found.includes(owner.es), wrong?.endsWith(`|${ar}`) ?? false)}>
                  {ar}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
