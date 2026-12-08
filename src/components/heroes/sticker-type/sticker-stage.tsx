"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { useIntro } from "./intro-context";
import { runIntro } from "./intro-timeline";
import { RING, WORD, stickerSrc } from "./stickers";
import { WordLetter } from "./word-letter";
import styles from "./sticker-type.module.css";

type Phase = "intro" | "idle";

interface StickerStageProps {
  heading: string;
  loading: string;
  loadingIsArabic: boolean;
  /** Tagline + CTA, revealed at the end of the intro. */
  children: ReactNode;
}

export function StickerStage({ heading, loading, loadingIsArabic, children }: StickerStageProps) {
  const { runId } = useIntro();
  const [phase, setPhase] = useState<Phase>("intro");
  const stageRef = useRef<HTMLElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const counterRef = useRef<HTMLDivElement>(null);
  const counterValueRef = useRef<HTMLSpanElement>(null);
  const afterRef = useRef<HTMLDivElement>(null);
  const ringRefs = useRef<HTMLImageElement[]>([]);
  const glyphRefs = useRef<HTMLSpanElement[]>([]);

  useEffect(() => {
    let stop: (() => void) | undefined;
    let cancelled = false;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Measure only once the serif is in, so stickers land exactly on the real glyphs.
    document.fonts.ready.then(() => {
      if (cancelled) return;
      const [stage, word, counter, counterValue, after] = [
        stageRef.current,
        wordRef.current,
        counterRef.current,
        counterValueRef.current,
        afterRef.current,
      ];
      if (reduceMotion || !stage || !word || !counter || !counterValue || !after) {
        setPhase("idle");
        return;
      }
      setPhase("intro");
      stop = runIntro(
        { stage, word, counter, counterValue, after, ringStickers: ringRefs.current, glyphs: glyphRefs.current },
        () => flushSync(() => setPhase("idle")),
      );
    });

    return () => {
      cancelled = true;
      stop?.();
    };
  }, [runId]);

  return (
    <main
      ref={stageRef}
      data-phase={phase}
      className={`${styles.root} relative flex flex-1 items-center justify-center overflow-hidden`}
    >
      <div className="relative -translate-y-[3.5svh]">
        <h1>
          <span lang="es" dir="ltr" className="sr-only">
            Español.{" "}
          </span>
          <span className="sr-only">{heading}</span>
          <span ref={wordRef} aria-hidden lang="es" dir="ltr" className={`${styles.word} block`}>
            {WORD.map((letter, i) => (
              <WordLetter
                key={letter.char}
                letter={letter}
                glyphRef={(el) => {
                  if (el) glyphRefs.current[i] = el;
                }}
              />
            ))}
          </span>
        </h1>

        <div
          ref={counterRef}
          aria-hidden
          className={`${styles.counter} pointer-events-none absolute inset-0 flex flex-col items-center justify-center`}
        >
          <p dir="ltr" className="flex items-start font-[family-name:var(--font-instrument-serif)] leading-none text-rose-900">
            <span ref={counterValueRef} className="text-[104px] tracking-[-0.02em] tabular-nums">
              0
            </span>
            <span className="mt-2 ms-1 text-[30px]">%</span>
          </p>
          <p
            className={`mt-3 text-muted ${
              loadingIsArabic
                ? "font-[family-name:var(--font-plex-arabic)] text-[12px]"
                : "font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.24em]"
            }`}
          >
            {loading}
          </p>
        </div>

        <div ref={afterRef} className={`${styles.after} absolute inset-x-0 top-full mt-[7svh] flex flex-col items-center gap-4`}>
          {children}
        </div>
      </div>

      <div aria-hidden className={`${styles.ring} pointer-events-none absolute inset-0`}>
        {RING.map((sticker, i) => (
          // eslint-disable-next-line @next/next/no-img-element -- decorative SVG sticker, sized at runtime
          <img
            key={sticker.name}
            ref={(el) => {
              if (el) ringRefs.current[i] = el;
            }}
            src={stickerSrc(sticker.name)}
            alt=""
            width={32}
            height={32}
            draggable={false}
            className={styles.ringSticker}
          />
        ))}
      </div>
    </main>
  );
}
