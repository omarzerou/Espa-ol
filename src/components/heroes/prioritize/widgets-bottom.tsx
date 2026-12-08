/* eslint-disable @next/next/no-img-element -- tiny static decorative SVG stickers, no optimisation needed */
import { WhatsappIcon } from "@/components/whatsapp-button";
import type { PrioritizeCopy } from "./copy";
import { GlassFolder } from "./glass-folder";
import styles from "./prioritize.module.css";
import { WidgetSlot } from "./widget-slot";

type Dir = "ltr" | "rtl";

const LATIN = "font-[family-name:var(--font-inter)]";
const BADGE_STYLES = ["bg-rose-600 text-white", "bg-rose-100 text-rose-700"] as const;

// Bottom-start: level progress rows (badge, level, streak, gradient bar).
export function ProgressWidget({ dir, copy }: { dir: Dir; copy: PrioritizeCopy["progress"] }) {
  return (
    <WidgetSlot
      position={{ insetInlineStart: 46, bottom: -48 }}
      motion={{ from: { inline: -1, block: 1 }, depth: 8, order: 4, floatSeconds: 8.2, floatPhase: 3.4, tilt: -1.5 }}
    >
      <GlassFolder width={306} height={258} dir={dir} tabSide="end" tabWidth={150}>
        <p className="ps-6 pt-[38px] text-[15px] font-medium tracking-[-0.01em] text-ink">{copy.title}</p>
        <ul className="mt-3 flex flex-col gap-2 px-3.5">
          {copy.rows.map((row, index) => (
            <li key={row.badge} className={`rounded-[14px] bg-white px-3 pt-2.5 pb-3 ${styles.tileShadow}`}>
              <div className="flex items-center gap-2">
                <span
                  className={`${LATIN} grid size-[22px] place-items-center rounded-full text-[9.5px] font-bold tracking-[-0.02em] ${BADGE_STYLES[index % BADGE_STYLES.length]}`}
                >
                  {row.badge}
                </span>
                <span className="text-[13px] font-medium text-ink">{row.label}</span>
                {index === 0 && (
                  <span className="ms-auto inline-flex items-center gap-1 rounded-full bg-rose-50 py-0.5 ps-1.5 pe-2 text-[11px] font-medium text-rose-700">
                    <img src="/stickers/fire.svg" alt="" width={13} height={13} draggable={false} />
                    {copy.streak}
                  </span>
                )}
              </div>
              <div className="mt-2.5 flex items-center gap-2.5">
                <span className="h-[5px] flex-1 overflow-hidden rounded-full bg-line">
                  <span
                    className={`block h-full rounded-full ${styles.progressFill}`}
                    style={{ width: `${row.percent}%` }}
                  />
                </span>
                <span className={`${LATIN} w-7 text-end text-[10.5px] font-medium text-subtle tabular-nums`}>
                  {row.percent}%
                </span>
              </div>
            </li>
          ))}
        </ul>
      </GlassFolder>
    </WidgetSlot>
  );
}

const APP_TILE = `grid size-[62px] place-items-center rounded-[17px] bg-white ${styles.tileShadow}`;

// Bottom-end: "learn anywhere" folder with three app tiles.
export function AnywhereWidget({ dir, copy }: { dir: Dir; copy: PrioritizeCopy["anywhere"] }) {
  return (
    <WidgetSlot
      position={{ insetInlineEnd: 44, bottom: -54 }}
      motion={{ from: { inline: 1, block: 1 }, depth: 6, order: 5, floatSeconds: 9.8, floatPhase: 5.2, tilt: 4 }}
    >
      <GlassFolder width={290} height={252} dir={dir} tabSide="start" tabWidth={100}>
        <p className="ps-6 pt-[58px] text-[15px] font-medium tracking-[-0.01em] text-ink">{copy.title}</p>
        <div className="mt-4 flex gap-3 ps-6">
          <span className={APP_TILE}>
            <WhatsappIcon className="size-[30px] text-whatsapp" />
          </span>
          <span className={APP_TILE}>
            <img src="/stickers/clapper-board.svg" alt="" width={32} height={32} draggable={false} />
          </span>
          <span className={APP_TILE}>
            <img src="/stickers/graduation-cap.svg" alt="" width={32} height={32} draggable={false} />
          </span>
        </div>
      </GlassFolder>
    </WidgetSlot>
  );
}
