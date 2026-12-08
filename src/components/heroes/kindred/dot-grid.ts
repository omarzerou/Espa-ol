// Grid geometry and per-cell constants for the LED dot matrix (recomputed only on resize).

const MIN_STEP = 5;
const COLUMNS_TARGET = 205; // ≈7px column pitch at 1440px
const ROW_STEP_RATIO = 2.05; // dots nearly touch along a row, clear gaps between rows (LED scanlines)
const BASE_RADIUS_RATIO = 0.46;

// Fingertips dissolve before reaching the CTA in the middle of the screen. The reference uses .035→.11
// for a ~120px pill; our longest label ("Empieza con Sara") is ~155px, so the window moves out by the
// extra half-width (≈.013 of 1440px) to keep the same clearance.
const CENTRE_FADE_FROM = 0.048;
const CENTRE_FADE_TO = 0.123;
// Elliptical quiet zone around the copy block.
const QUIET_HALF_WIDTH = 0.2;
const QUIET_CENTRE_Y = 0.385;
const QUIET_HALF_HEIGHT = 0.085;
const QUIET_FADE_FROM = 0.85;
const QUIET_FADE_TO = 1.25;

export function hash(a: number, b: number): number {
  const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** Clamped smoothstep. */
export function smooth(edge0: number, edge1: number, x: number): number {
  const k = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return k * k * (3 - 2 * k);
}

export interface DotGrid {
  width: number;
  height: number;
  step: number;
  rowStep: number;
  cols: number;
  rows: number;
  radius: number;
  /** Per-cell random threshold deciding when the cell flips pose. */
  seed: Float32Array;
  /** Per-cell static attenuation: centre fade × copy quiet zone. */
  mask: Float32Array;
  /** Screen position of each field pixel centre (the field maps cols×rows onto the whole canvas). */
  fieldX: Float32Array;
  fieldY: Float32Array;
}

export function createDotGrid(width: number, height: number): DotGrid {
  const step = Math.max(MIN_STEP, width / COLUMNS_TARGET);
  const rowStep = step * ROW_STEP_RATIO;
  const cols = Math.ceil(width / step);
  const rows = Math.ceil(height / rowStep);
  const seed = new Float32Array(cols * rows);
  const mask = new Float32Array(cols * rows);

  for (let j = 0; j < rows; j++) {
    const ey = ((j + 0.5) * rowStep / height - QUIET_CENTRE_Y) / QUIET_HALF_HEIGHT;
    for (let i = 0; i < cols; i++) {
      const k = j * cols + i;
      seed[k] = 0.55 * hash(i, j) + 0.45 * hash(j * 3.1, 7.7);
      const cx = Math.abs((i + 0.5) / cols - 0.5);
      const ex = cx / QUIET_HALF_WIDTH;
      mask[k] =
        smooth(CENTRE_FADE_FROM, CENTRE_FADE_TO, cx) * smooth(QUIET_FADE_FROM, QUIET_FADE_TO, Math.hypot(ex, ey));
    }
  }

  const fieldX = new Float32Array(cols);
  for (let i = 0; i < cols; i++) fieldX[i] = ((i + 0.5) * width) / cols;
  const fieldY = new Float32Array(rows);
  for (let j = 0; j < rows; j++) fieldY[j] = ((j + 0.5) * height) / rows;

  return {
    width,
    height,
    step,
    rowStep,
    cols,
    rows,
    radius: step * BASE_RADIUS_RATIO,
    seed,
    mask,
    fieldX,
    fieldY,
  };
}
