"use client";
import styles from "./learn.module.css";

const PIECES = [
  { s: "sparkles", dx: "-150px", dy: "-120px", rot: "-30deg", delay: 0 },
  { s: "star", dx: "140px", dy: "-130px", rot: "25deg", delay: 60 },
  { s: "tulip", dx: "-170px", dy: "30px", rot: "-15deg", delay: 120 },
  { s: "glowing-star", dx: "170px", dy: "40px", rot: "35deg", delay: 30 },
  { s: "cherry-blossom", dx: "-80px", dy: "-170px", rot: "20deg", delay: 90 },
  { s: "rose", dx: "90px", dy: "-175px", rot: "-25deg", delay: 150 },
  { s: "sparkles", dx: "0px", dy: "-190px", rot: "10deg", delay: 200 },
  { s: "hibiscus", dx: "-120px", dy: "110px", rot: "-40deg", delay: 170 },
  { s: "star", dx: "120px", dy: "120px", rot: "40deg", delay: 110 },
] as const;

/** One-shot sticker burst behind the "well done" card (hidden with reduced motion). */
export function StickerBurst() {
  return (
    <div className={styles.burst} aria-hidden="true">
      {PIECES.map((p, i) => (
        // eslint-disable-next-line @next/next/no-img-element -- local SVG stickers
        <img
          key={i}
          src={`/stickers/${p.s}.svg`}
          alt=""
          className={styles.burstItem}
          style={{ ["--dx" as string]: p.dx, ["--dy" as string]: p.dy, ["--rot" as string]: p.rot, animationDelay: `${p.delay}ms` }}
        />
      ))}
    </div>
  );
}
