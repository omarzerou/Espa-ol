import type { CSSProperties, ReactNode } from "react";
import { folderPath } from "./folder-path";
import styles from "./prioritize.module.css";

const SHADOW_FILTER_ID = "prioritize-glass-shadow";
const SHADOW_HOVER_FILTER_ID = "prioritize-glass-shadow-hover";
const DEFAULT_RADIUS = 26;
const DEFAULT_TAB_HEIGHT = 20;

interface GlassFolderProps {
  width: number;
  height: number;
  dir: "ltr" | "rtl";
  // Logical side of the tab; omit tabWidth for a plain frosted sheet.
  tabSide?: "start" | "end";
  tabWidth?: number;
  tabHeight?: number;
  radius?: number;
  className?: string;
  children?: ReactNode;
}

// Frosted-glass folder: translucent blurred fill clipped to the folder outline, a soft white rim,
// a 1px hairline and an outer-only shadow (so the shadow never muddies the translucent glass).
export function GlassFolder({
  width,
  height,
  dir,
  tabSide = "start",
  tabWidth = 0,
  tabHeight = DEFAULT_TAB_HEIGHT,
  radius = DEFAULT_RADIUS,
  className = "",
  children,
}: GlassFolderProps) {
  const physicalSide = (tabSide === "start") === (dir === "ltr") ? "left" : "right";
  const d = folderPath({ width, height, radius, tabWidth, tabHeight, tabSide: physicalSide });
  const box: CSSProperties = { width, height };
  // A mask (not clip-path): Chrome clips the backdrop blur of a clip-path'd element unreliably.
  const shapeMask = `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${height}'><path d='${d}'/></svg>`,
  )}")`;
  const glassStyle: CSSProperties = { ...box, maskImage: shapeMask, WebkitMaskImage: shapeMask };

  return (
    <div className={`relative ${className}`} style={box}>
      <svg className={styles.glassShadow} width={width} height={height} aria-hidden>
        <path d={d} filter={`url(#${SHADOW_FILTER_ID})`} />
      </svg>
      <svg className={styles.glassShadowHover} width={width} height={height} aria-hidden>
        <path d={d} filter={`url(#${SHADOW_HOVER_FILTER_ID})`} />
      </svg>
      <div className={`${styles.glass} backdrop-blur-[14px] backdrop-saturate-[1.15]`} style={glassStyle}>
        <svg className="absolute inset-0" width={width} height={height} aria-hidden>
          {/* Strokes are centred on the outline; the mask keeps only their inner half. */}
          <path d={d} fill="none" stroke="rgb(31 26 29 / 0.06)" strokeWidth={13} />
          <path d={d} fill="none" stroke="white" strokeOpacity={0.95} strokeWidth={10} />
          <path d={d} fill="none" stroke="rgb(31 26 29 / 0.09)" strokeWidth={2} />
        </svg>
        <div className="relative h-full">{children}</div>
      </div>
    </div>
  );
}

// Shared SVG filters (rendered once per hero). Each is merged shadows minus the shape itself.
export function GlassDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden focusable="false">
      <defs>
        <OuterShadow id={SHADOW_FILTER_ID} spread={14} offset={12} opacity={0.09} />
        <OuterShadow id={SHADOW_HOVER_FILTER_ID} spread={20} offset={18} opacity={0.13} />
      </defs>
    </svg>
  );
}

function OuterShadow({ id, spread, offset, opacity }: { id: string; spread: number; offset: number; opacity: number }) {
  return (
    <filter id={id} x="-40%" y="-40%" width="180%" height="190%" colorInterpolationFilters="sRGB">
      <feGaussianBlur in="SourceAlpha" stdDeviation={spread} result="wideBlur" />
      <feOffset in="wideBlur" dy={offset} result="wideOffset" />
      <feFlood floodColor="rgb(84 32 56)" floodOpacity={opacity} />
      <feComposite in2="wideOffset" operator="in" result="wide" />
      <feGaussianBlur in="SourceAlpha" stdDeviation={1.2} result="tightBlur" />
      <feOffset in="tightBlur" dy={1} result="tightOffset" />
      <feFlood floodColor="rgb(84 32 56)" floodOpacity={0.07} />
      <feComposite in2="tightOffset" operator="in" result="tight" />
      <feMerge result="shadows">
        <feMergeNode in="wide" />
        <feMergeNode in="tight" />
      </feMerge>
      <feComposite in="shadows" in2="SourceAlpha" operator="out" />
    </filter>
  );
}
