// Variation 1 · "Staircase": six steps that rise from A1 to C2. Open levels are solid plum,
// the ones still in preparation are quiet outlines. On phones the stair turns sideways.
import type { CSSProperties } from "react";
import { LEVELS } from "@/config/levels";
import type { Locale } from "@/i18n/config";
import base from "../how-it-works/how.module.css";
import { Sticker } from "../how-it-works/shared";
import { LEVEL_STICKERS, LEVELS_COPY } from "./copy";
import { LevelsHeader, StatusPill } from "./parts";
import styles from "./levels.module.css";

const MIN_HEIGHT_PX = 168; // desktop height of A1; each level adds one riser
const RISER_PX = 20;
const MIN_WIDTH_PCT = 62; // phone width of A1; the stair grows to 100% at C2
const STAGGER_MS = 80;

export function LevelsStairs({ lang, copy: edited }: { lang: Locale; copy?: (typeof LEVELS_COPY)[Locale] }) {
  const copy = edited ?? LEVELS_COPY[lang];
  const last = LEVELS.length - 1;

  return (
    <section aria-labelledby="levels-title" className={`${base.root} bg-white py-14 md:py-16`}>
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <LevelsHeader copy={copy} />

        <ol className={`${styles.stairs} mt-8 lg:mt-16`}>
          {LEVELS.map((level, index) => {
            const text = copy.levels[level.code];
            const style = {
              "--h": `${MIN_HEIGHT_PX + index * RISER_PX}px`,
              "--w": `${MIN_WIDTH_PCT + ((100 - MIN_WIDTH_PCT) * index) / last}%`,
              "--reveal-delay": `${index * STAGGER_MS}ms`,
            } as CSSProperties;
            return (
              <li
                key={level.code}
                data-reveal
                style={style}
                className={`${styles.stair} ${level.available ? styles.onDark : styles.locked}`}
              >
                <div className={styles.stairBlock}>
                  <div className="flex items-center justify-between gap-3">
                    <span dir="ltr" className={`${base.display} text-[36px] lg:text-[48px]`}>
                      {level.code}
                    </span>
                    <Sticker name={LEVEL_STICKERS[level.code]} size={40} className={`${styles.stickerHop} lg:hidden`} />
                  </div>
                  <Sticker
                    name={LEVEL_STICKERS[level.code]}
                    size={52}
                    className={`${styles.stickerHop} absolute -top-14 hidden lg:block`}
                  />
                  <div className="ms-auto flex min-w-0 flex-col items-end gap-2 text-end lg:ms-0 lg:items-start lg:text-start">
                    <span className="text-[15px] font-medium">{text.name}</span>
                    <StatusPill open={level.available} copy={copy} />
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
