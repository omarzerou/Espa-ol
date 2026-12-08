/* eslint-disable @next/next/no-img-element -- tiny static decorative SVG stickers, no optimisation needed */
import { SPANISH_SNIPPETS, type PrioritizeCopy } from "./copy";
import { GlassFolder } from "./glass-folder";
import { CheckIcon, ClockIcon, PinIcon } from "./icons";
import styles from "./prioritize.module.css";
import { WidgetSlot } from "./widget-slot";

type Dir = "ltr" | "rtl";

const LATIN = "font-[family-name:var(--font-inter)]";

// Top-start: blush sticky note, overlapped by a frosted folder holding a checkbox tile.
export function NoteWidgets({ dir }: { dir: Dir }) {
  return (
    <>
      <WidgetSlot
        position={{ insetInlineStart: 30, top: 44 }}
        motion={{ from: { inline: -1, block: -1 }, depth: 5, order: 0, floatSeconds: 8.6, floatPhase: 1.2, tilt: 3 }}
      >
        <div className={`relative h-[186px] w-[194px] rounded-[5px] ${styles.note}`}>
          <PinIcon className="absolute start-1/2 top-1.5 size-[22px] -translate-x-1/2 rtl:translate-x-1/2" />
          <p
            dir="ltr"
            lang="es"
            className="ps-5 pt-10 font-[family-name:var(--font-caveat)] text-[25px] leading-[1.18] font-semibold text-rose-900"
          >
            {SPANISH_SNIPPETS.note.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </p>
        </div>
      </WidgetSlot>

      <WidgetSlot
        position={{ insetInlineStart: -74, top: 152 }}
        motion={{ from: { inline: -1, block: -1 }, depth: 9, order: 1, floatSeconds: 9.4, floatPhase: 4.1, tilt: -2 }}
      >
        <GlassFolder width={252} height={178} dir={dir} tabSide="start" tabWidth={112}>
          <div
            className={`absolute start-[100px] top-[50px] grid size-[72px] place-items-center rounded-[19px] bg-white ${styles.tileShadow}`}
          >
            <span className="grid size-9 place-items-center rounded-[10px] bg-rose-600 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_2px_6px_-2px_rgb(214_51_108/0.6)]">
              <CheckIcon className="size-[22px]" />
            </span>
          </div>
        </GlassFolder>
      </WidgetSlot>
    </>
  );
}

// Top-end: "next class" folder with a floating stopwatch tile and a frosted sheet resting on it.
export function NextClassWidgets({ dir, copy }: { dir: Dir; copy: PrioritizeCopy["nextClass"] }) {
  return (
    <>
      <WidgetSlot
        position={{ insetInlineEnd: -34, top: 26 }}
        motion={{ from: { inline: 1, block: -1 }, depth: 7, order: 2, floatSeconds: 9, floatPhase: 2.6, tilt: 2.5 }}
      >
        <div className="relative">
          <div
            className={`absolute -start-[70px] top-2 grid size-[54px] place-items-center rounded-[15px] bg-white ${styles.tileShadow}`}
          >
            <img src="/stickers/stopwatch.svg" alt="" width={30} height={30} draggable={false} />
          </div>
          <GlassFolder width={278} height={204} dir={dir} tabSide="start" tabWidth={98}>
            <p className="ps-6 pt-[34px] text-[15px] font-medium tracking-[-0.01em] text-ink">{copy.title}</p>
            <div className={`absolute start-4 top-[70px] w-[262px] rounded-[16px] bg-white px-4 py-3.5 ${styles.tileShadow}`}>
              <p className="text-[14px] font-semibold text-ink">
                <bdi dir="ltr" lang="es" className={`${LATIN} tracking-[-0.01em]`}>
                  {SPANISH_SNIPPETS.liveClass}
                </bdi>
              </p>
              <p className="mt-0.5 text-[12.5px] text-muted">{copy.teacher}</p>
              <p className="mt-3 text-[11px] text-subtle">{copy.today}</p>
              <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-[12px] font-medium text-rose-700 ring-1 ring-rose-100">
                <ClockIcon className="size-3.5" />
                <bdi dir="ltr" className={`${LATIN} tabular-nums`}>
                  {SPANISH_SNIPPETS.time}
                </bdi>
              </span>
            </div>
          </GlassFolder>
        </div>
      </WidgetSlot>

      <WidgetSlot
        position={{ insetInlineEnd: -66, top: 104 }}
        motion={{ from: { inline: 1, block: -1 }, depth: 10, order: 3, floatSeconds: 10, floatPhase: 6.3, tilt: 8 }}
      >
        <GlassFolder width={136} height={196} dir={dir} radius={24} />
      </WidgetSlot>
    </>
  );
}
