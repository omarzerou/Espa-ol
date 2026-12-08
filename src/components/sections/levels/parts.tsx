// Pieces shared by the three "Levels" variations.
import base from "../how-it-works/how.module.css";
import type { LevelsCopy } from "./copy";
import styles from "./levels.module.css";

export function LevelsHeader({ copy, centered = false }: { copy: LevelsCopy; centered?: boolean }) {
  return (
    <header
      data-reveal
      className={
        centered
          ? "mx-auto max-w-2xl text-center"
          : "flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-10"
      }
    >
      <div>
        <p className={`${base.mono} text-rose-600`}>{copy.eyebrow}</p>
        <h2 id="levels-title" className={`${base.display} mt-3 text-[40px] md:text-[52px]`}>
          {copy.title}
        </h2>
      </div>
      <p className={`${base.body} max-w-sm md:pb-2 ${centered ? "mx-auto mt-3" : ""}`}>{copy.lead}</p>
    </header>
  );
}

export function StatusPill({ open, copy }: { open: boolean; copy: LevelsCopy }) {
  return (
    <span className={`${styles.pill} ${open ? styles.pillOpen : styles.pillSoon}`}>
      {open ? copy.available : copy.soon}
    </span>
  );
}
