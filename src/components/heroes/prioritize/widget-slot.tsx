import type { CSSProperties, ReactNode } from "react";
import styles from "./prioritize.module.css";

export interface SlotMotion {
  // Corner the widget eases in from (logical inline axis, physical block axis).
  from: { inline: -1 | 1; block: -1 | 1 };
  // Parallax depth in px (max shift at the panel edge) and the entrance order.
  depth: number;
  order: number;
  floatSeconds: number;
  floatPhase: number;
  // Resting tilt in degrees for LTR; mirrored automatically in RTL.
  tilt?: number;
}

interface WidgetSlotProps {
  position: Pick<CSSProperties, "insetInlineStart" | "insetInlineEnd" | "top" | "bottom">;
  motion: SlotMotion;
  className?: string;
  children: ReactNode;
}

const ENTRANCE_BASE_MS = 260;
const ENTRANCE_STAGGER_MS = 110;

// Absolute slot for a corner widget. Each concern gets its own layer so their transforms never fight:
// entrance (translate/opacity) -> parallax (transform) -> idle float (translate) -> tilt + hover lift.
export function WidgetSlot({ position, motion, className = "", children }: WidgetSlotProps) {
  const vars = {
    ...position,
    "--from-x": motion.from.inline,
    "--from-y": motion.from.block,
    "--depth": motion.depth,
    "--d": `${ENTRANCE_BASE_MS + motion.order * ENTRANCE_STAGGER_MS}ms`,
    "--float-s": `${motion.floatSeconds}s`,
    "--float-phase": `${-motion.floatPhase}s`,
    "--tilt": `${motion.tilt ?? 0}deg`,
  } as CSSProperties;

  return (
    <div className={`absolute ${styles.slot} ${className}`} style={vars}>
      <div className={styles.parallax}>
        <div className={styles.float}>
          <div className={styles.lift}>{children}</div>
        </div>
      </div>
    </div>
  );
}
