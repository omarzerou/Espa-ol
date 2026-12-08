// Variation 2 · "The path": one fine line draws itself across the page when it scrolls into view,
// and each step pops up on it as a white disc with its sticker. Reads as a short journey.
import type { CSSProperties } from "react";
import type { Locale } from "@/i18n/config";
import { HOW_COPY } from "./copy";
import { PathTrack } from "./path-track";
import { Sticker } from "./shared";
import styles from "./how.module.css";

// The line is drawn in a 1200 × 160 box stretched to the full width; the stops sit on it.
const VIEW_W = 1200;
const VIEW_H = 150;
const STOPS = [
  { x: 200, y: 62 },
  { x: 600, y: 108 },
  { x: 1000, y: 52 },
] as const;
const PATH_D =
  "M 0 96 C 80 96 120 62 200 62 S 480 108 600 108 S 880 52 1000 52 S 1150 74 1200 74";
const POP_MS = [450, 950, 1450] as const; // discs appear as the line reaches them

export function HowPath({ lang, copy: edited }: { lang: Locale; copy?: (typeof HOW_COPY)[Locale] }) {
  const copy = edited ?? HOW_COPY[lang];

  return (
    <section aria-labelledby="how-title" className={`${styles.root} overflow-hidden bg-white py-14 md:py-16`}>
      <header data-reveal className="mx-auto max-w-2xl px-5 text-center md:px-8">
        <p className={`${styles.mono} text-rose-600`}>{copy.eyebrow}</p>
        <h2 id="how-title" className={`${styles.display} mt-3 text-[40px] md:text-[52px]`}>
          {copy.title}
        </h2>
        <p className={`${styles.body} mx-auto mt-3 max-w-md`}>{copy.lead}</p>
      </header>

      <div className="mx-auto mt-8 max-w-6xl px-5 md:px-8">
        <PathTrack className={`${styles.pathTrack} relative hidden md:block`} style={{ height: VIEW_H }}>
          <svg
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full overflow-visible rtl:-scale-x-100"
            fill="none"
          >
            <path
              d={PATH_D}
              pathLength={1}
              className={styles.pathLine}
              stroke="var(--color-rose-300)"
              strokeWidth="1.5"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {STOPS.map((stop, index) => {
            const step = copy.steps[index];
            return (
              <div
                key={step.tag}
                className={`${styles.stop} ${styles.pathStep}`}
                style={{
                  insetInlineStart: `${(stop.x / VIEW_W) * 100}%`,
                  top: `${(stop.y / VIEW_H) * 100}%`,
                }}
              >
                <div className={`${styles.disc} relative`} style={{ "--pop": `${POP_MS[index]}ms` } as CSSProperties}>
                  <Sticker name={step.stickers[0]} size={52} />
                  <span className={styles.discTag}>0{index + 1}</span>
                </div>
              </div>
            );
          })}
        </PathTrack>

        {/* Phones: the path turns vertical; a thin line runs down behind the discs. */}
        <ol className={`${styles.pathList} grid gap-7 md:mt-8 md:grid-cols-3 md:gap-12 md:text-center`}>
          {copy.steps.map((step, index) => (
            <li
              key={step.tag}
              data-reveal
              style={{ "--reveal-delay": `${POP_MS[index] - 200}ms` } as CSSProperties}
              className="relative flex items-start gap-5 md:mx-auto md:block md:max-w-[19rem]"
            >
              <div className={`${styles.disc} ${styles.discSmall} relative shrink-0 md:hidden`} aria-hidden="true">
                <Sticker name={step.stickers[0]} size={34} />
                <span className={styles.discTag}>0{index + 1}</span>
              </div>
              <div className="pt-1 md:pt-0">
                <p className={`${styles.mono} text-subtle`}>{step.tag}</p>
                <h3 className={`${styles.display} mt-2 text-[24px] md:text-[26px]`}>{step.title}</h3>
                <p className={`${styles.body} mt-2 md:mt-3`}>{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
