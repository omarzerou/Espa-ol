"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { flushSync } from "react-dom";
import { useIntro } from "./intro-context";
import { runIntro } from "./intro-timeline";
import { RING, WORD, WORD_AR, stickerSrc } from "./stickers";
import { WordLetter } from "./word-letter";
import styles from "./sticker-type.module.css";

type Phase = "intro" | "idle";

/** Keep in sync with the 768px breakpoint in sticker-type.module.css. */
const SMALL_SCREEN = "(max-width: 767px)";
/** Phones: after this pause, the letters show their stickers once, one by one. */
const AUTOPLAY_START_MS = 900;
const AUTOPLAY_STEP_MS = 1500;

// On touch screens, play each letter's cluster once so people discover the stickers; any tap stops it.
function useTouchAutoplay(
  phase: Phase,
  glyphsRef: RefObject<HTMLSpanElement[]>,
  stageRef: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    const stage = stageRef.current;
    if (phase !== "idle" || !stage) return;
    if (!window.matchMedia(SMALL_SCREEN).matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const letters = glyphsRef.current
      .map((glyph) => glyph.parentElement)
      .filter((el) => el !== null);
    const timers: number[] = [];
    const clear = () => letters.forEach((el) => delete el.dataset.active);
    const stop = () => {
      timers.forEach((id) => window.clearTimeout(id));
      timers.length = 0;
    };

    letters.forEach((letter, i) => {
      timers.push(
        window.setTimeout(
          () => {
            clear();
            letter.dataset.active = "";
          },
          AUTOPLAY_START_MS + i * AUTOPLAY_STEP_MS,
        ),
      );
    });
    timers.push(
      window.setTimeout(
        clear,
        AUTOPLAY_START_MS + letters.length * AUTOPLAY_STEP_MS,
      ),
    );

    stage.addEventListener("pointerdown", stop, { once: true });
    return () => {
      stop();
      stage.removeEventListener("pointerdown", stop);
    };
  }, [phase, glyphsRef, stageRef]);
}

/**
 * classic: the word centred alone, text hanging below it.
 * stack: text above, the word, text below, all centred as one group.
 */
export type StageLayout = "classic" | "stack";

interface StickerStageProps {
  heading: string;
  loading: string;
  loadingIsArabic: boolean;
  layout?: StageLayout;
  /** Text above the word (layout "stack"). */
  above?: ReactNode;
  /** CSS font sizes of the word, desktop and phone. Defaults live in the CSS module. */
  wordSize?: string;
  wordSizeSmall?: string;
  /** Which big word to draw: "Español" (Latin serif) or «الإسبانية» (Arabic Naskh). */
  script?: "latin" | "arabic";
  /** Text after the word (tagline + CTA), revealed at the end of the intro. */
  children: ReactNode;
}

export function StickerStage({
  heading,
  loading,
  loadingIsArabic,
  layout = "classic",
  above,
  wordSize,
  wordSizeSmall,
  script = "latin",
  children,
}: StickerStageProps) {
  const { runId } = useIntro();
  const [phase, setPhase] = useState<Phase>("intro");
  const stageRef = useRef<HTMLElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const counterRef = useRef<HTMLDivElement>(null);
  const counterValueRef = useRef<HTMLSpanElement>(null);
  const afterRef = useRef<HTMLDivElement>(null);
  const ringRefs = useRef<HTMLImageElement[]>([]);
  const glyphRefs = useRef<HTMLSpanElement[]>([]);
  useTouchAutoplay(phase, glyphRefs, stageRef);

  useEffect(() => {
    let stop: (() => void) | undefined;
    let cancelled = false;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    // Phones skip the loader entirely (the CSS already shows the word from the first paint).
    const smallScreen = window.matchMedia(SMALL_SCREEN).matches;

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
      if (
        reduceMotion ||
        smallScreen ||
        !stage ||
        !word ||
        !counter ||
        !counterValue ||
        !after
      ) {
        setPhase("idle");
        return;
      }
      setPhase("intro");
      stop = runIntro(
        {
          stage,
          word,
          counter,
          counterValue,
          after,
          ringStickers: ringRefs.current,
          glyphs: glyphRefs.current,
        },
        () => flushSync(() => setPhase("idle")),
      );
    });

    return () => {
      cancelled = true;
      stop?.();
    };
  }, [runId]);

  const isArabicWord = script === "arabic";
  const letters = isArabicWord ? WORD_AR : WORD;
  const wordText = isArabicWord ? "الإسبانية" : "Español";
  const wordLang = isArabicWord ? "ar" : "es";
  const wordDir = isArabicWord ? "rtl" : "ltr";

  const wordBox = (
    <div className="relative">
      <h1>
        <span lang={wordLang} dir={wordDir} className="sr-only">
          {wordText}.{" "}
        </span>
        <span className="sr-only">{heading}</span>
        <span
          ref={wordRef}
          aria-hidden
          lang={wordLang}
          dir={wordDir}
          className={`${styles.word} ${isArabicWord ? styles.wordArabic : ""} block`}
        >
          {letters.map((letter, i) => (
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
        <p
          dir="ltr"
          className="flex items-start font-[family-name:var(--font-instrument-serif)] leading-none text-rose-900"
        >
          <span
            ref={counterValueRef}
            className="text-[104px] tracking-[-0.02em] tabular-nums"
          >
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
    </div>
  );
  const afterClass = `${styles.after} flex flex-col items-center gap-4 px-7 md:gap-5 md:px-0`;
  const sizes = {
    ...(wordSize && { ["--word-size" as string]: wordSize }),
    ...(wordSizeSmall && { ["--word-size-sm" as string]: wordSizeSmall }),
  };

  return (
    <main
      ref={stageRef}
      data-phase={phase}
      style={sizes}
      className={`${styles.root} relative flex flex-1 items-center justify-center overflow-hidden ${layout === "stack" ? "max-md:items-start max-md:pt-[7svh] max-md:pb-14" : ""}`}
    >
      {layout === "classic" && (
        <div className="relative max-md:w-full max-md:-translate-y-[3svh] max-md:text-center md:-translate-y-[13svh]">
          {wordBox}
          <div
            ref={afterRef}
            className={`${afterClass} inset-x-0 top-full mt-[3.5svh] max-md:relative md:absolute`}
          >
            {children}
          </div>
        </div>
      )}

      {layout === "stack" && (
        <div className="flex w-full flex-col items-center text-center md:-translate-y-[3svh]">
          {above && (
            <div className={`${styles.above} w-full px-7`}>{above}</div>
          )}
          {wordBox}
          <div ref={afterRef} className={afterClass}>
            {children}
          </div>
        </div>
      )}

      <div
        aria-hidden
        className={`${styles.ring} pointer-events-none absolute inset-0 max-md:hidden`}
      >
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
            loading="lazy"
            draggable={false}
            className={styles.ringSticker}
          />
        ))}
      </div>
    </main>
  );
}
