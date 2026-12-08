"use client";

import type { PointerEvent, Ref } from "react";
import { stickerSrc, type WordLetter as WordLetterData } from "./stickers";
import styles from "./sticker-type.module.css";

/** How strongly the cluster follows the cursor, and the max drift in px. */
const FOLLOW = 0.08;
const FOLLOW_MAX = 10;
/** Stagger between the stickers of one cluster bursting out. */
const BURST_STAGGER_MS = 45;

const clamp = (value: number) => Math.max(-FOLLOW_MAX, Math.min(FOLLOW_MAX, value));

function follow(event: PointerEvent<HTMLSpanElement>) {
  const target = event.currentTarget;
  const rect = target.getBoundingClientRect();
  const dx = event.clientX - (rect.left + rect.width / 2);
  const dy = event.clientY - (rect.top + rect.height / 2);
  target.style.setProperty("--mx", `${clamp(dx * FOLLOW)}px`);
  target.style.setProperty("--my", `${clamp(dy * FOLLOW)}px`);
}

function rest(event: PointerEvent<HTMLSpanElement>) {
  event.currentTarget.style.removeProperty("--mx");
  event.currentTarget.style.removeProperty("--my");
}

interface WordLetterProps {
  letter: WordLetterData;
  glyphRef: Ref<HTMLSpanElement>;
}

// One letter of the word plus the sticker cluster + label chip that replace it on hover.
export function WordLetter({ letter, glyphRef }: WordLetterProps) {
  // Front sticker last in the DOM so it paints on top; it still bursts out first.
  const [hero, ...behind] = letter.cluster;
  const ordered = [...behind.map((sticker, i) => ({ sticker, delay: (i + 1) * BURST_STAGGER_MS })), { sticker: hero, delay: 0 }];

  return (
    <span className={styles.letter} onPointerMove={follow} onPointerLeave={rest}>
      <span ref={glyphRef} className={styles.glyph}>
        {letter.char}
      </span>
      <span className={styles.cluster}>
        {ordered.map(({ sticker, delay }) => (
          // eslint-disable-next-line @next/next/no-img-element -- decorative SVG sticker, sized in em
          <img
            key={sticker.name}
            src={stickerSrc(sticker.name)}
            alt=""
            width={32}
            height={32}
            draggable={false}
            className={styles.sticker}
            style={{
              width: `${sticker.size}em`,
              height: `${sticker.size}em`,
              left: `${sticker.x - sticker.size / 2}em`,
              top: `${sticker.y - sticker.size / 2}em`,
              rotate: `${sticker.rotate}deg`,
              ["--delay" as string]: `${delay}ms`,
            }}
          />
        ))}
        <span className={styles.chipAnchor}>
          <span className={styles.chip} dir="ltr">
            <span lang="es" className={styles.chipEs}>
              {letter.es}
            </span>
            <span aria-hidden className={styles.chipDot}>
              ·
            </span>
            <span lang="ar" dir="rtl" className={styles.chipAr}>
              {letter.ar}
            </span>
          </span>
        </span>
      </span>
    </span>
  );
}
