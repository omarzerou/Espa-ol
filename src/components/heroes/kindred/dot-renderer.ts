// Per-frame rendering of the two reaching hands as an LED dot matrix.
// Allocation-free: hand transforms live in reusable objects and all per-cell data are typed arrays.
import { hash, smooth, type DotGrid } from "./dot-grid";
import { TILE_ASPECT, type LumTile, type LumTiles } from "./hand-sheet";

export const LOOP_SECONDS = 20;
const TAU = Math.PI * 2;

// Placement and drift (fractions of the canvas width/height).
const HAND_WIDTH = 0.53;
const HAND_CENTRE_Y = 0.54;
const EDGE_OVERHANG = 0.045; // forearms run past the screen edges
const REACH_MAIN = 0.035;
const REACH_DETAIL = 0.012;
const BREATH = 0.07;
const ROLL = 0.045;

// Pose switches: [on, off] start times in seconds, each blend lasting SWITCH_SECONDS.
const LEFT_SWITCH = [6.2, 14.6] as const;
const RIGHT_SWITCH = [2.4, 10.4] as const;
const SWITCH_SECONDS = 1.6;
const FRONT_WIDTH = 0.12;
const FRONT_THIN = 0.3;
const FRONT_KEEP_CHANCE = 0.4;

// Luminance → dot.
const INK_FLOOR = 0.16;
const INK_RANGE = 0.42;
const SHIMMER_DEPTH = 0.14;
const SHIMMER_SPEED = 3.2;
const SHIMMER_SPREAD = 40;
const LEVEL_TOLERANCE = 0.13;
const PINPOINT_RADIUS = 0.38;

// Row glitch.
const GLITCH_TICKS_PER_SECOND = 7;
const GLITCH_ROW_CHANCE = 0.965;
const GLITCH_MAX_SHIFT = 8;

/** Mutable, reused every frame: maps a screen point back into a hand tile. */
export interface HandTransform {
  pivotX: number;
  pivotY: number;
  cos: number;
  sin: number;
  invScale: number;
  left: number;
  top: number;
  width: number;
  height: number;
}

export function createHandTransform(): HandTransform {
  return { pivotX: 0, pivotY: 0, cos: 1, sin: 0, invScale: 1, left: 0, top: 0, width: 1, height: 1 };
}

/** Size (in field pixels) each tile occupies, used to pre-filter the luminance tiles. */
export function tileFieldSize(grid: DotGrid): { width: number; height: number } {
  const handWidth = grid.width * HAND_WIDTH;
  return {
    width: handWidth * (grid.cols / grid.width),
    height: handWidth * TILE_ASPECT * (grid.rows / grid.height),
  };
}

function updateHand(hand: HandTransform, isLeft: boolean, t: number, w: number, h: number): void {
  const a = (TAU * t) / LOOP_SECONDS;
  const phase = isLeft ? 0 : Math.PI; // counter-phase
  const reach = (REACH_MAIN * Math.sin(a + phase) + REACH_DETAIL * Math.sin(2 * a + 1.3 + phase)) * w;
  const scale = 1 + BREATH * Math.sin(a + 0.9 + phase);
  const rot = (isLeft ? 1 : -1) * ROLL * Math.sin(a + 2.1 + phase);
  const handWidth = w * HAND_WIDTH;
  const handHeight = handWidth * TILE_ASPECT;
  const cy = h * HAND_CENTRE_Y;

  hand.pivotX = isLeft ? 0 : w;
  hand.pivotY = cy;
  hand.cos = Math.cos(rot);
  hand.sin = Math.sin(rot);
  hand.invScale = 1 / scale;
  hand.left = isLeft ? reach - w * EDGE_OVERHANG : w - handWidth + w * EDGE_OVERHANG - reach;
  hand.top = cy - handHeight / 2;
  hand.width = handWidth;
  hand.height = handHeight;
}

/** Bilinear luminance of `tile` at screen point (x, y), or -1 where the tile is not drawn. */
function sampleHand(tile: LumTile, hand: HandTransform, x: number, y: number): number {
  const dx = x - hand.pivotX;
  const dy = y - hand.pivotY;
  const qx = hand.pivotX + (hand.cos * dx + hand.sin * dy) * hand.invScale;
  const qy = hand.pivotY + (hand.cos * dy - hand.sin * dx) * hand.invScale;
  const tw = tile.width;
  const th = tile.height;
  const u = ((qx - hand.left) / hand.width) * tw;
  const v = ((qy - hand.top) / hand.height) * th;
  if (u < 0 || v < 0 || u >= tw || v >= th) return -1;

  const fu = Math.min(tw - 1, Math.max(0, u - 0.5));
  const fv = Math.min(th - 1, Math.max(0, v - 0.5));
  const x0 = Math.floor(fu);
  const y0 = Math.floor(fv);
  const x1 = Math.min(tw - 1, x0 + 1);
  const y1 = Math.min(th - 1, y0 + 1);
  const ax = fu - x0;
  const ay = fv - y0;
  const d = tile.data;
  const top = d[y0 * tw + x0] + (d[y0 * tw + x1] - d[y0 * tw + x0]) * ax;
  const bottom = d[y1 * tw + x0] + (d[y1 * tw + x1] - d[y1 * tw + x0]) * ax;
  return top + (bottom - top) * ay;
}

function mixAt(t: number, on: number, off: number): number {
  return smooth(on, on + SWITCH_SECONDS, t) * (1 - smooth(off, off + SWITCH_SECONDS, t));
}

/** Quantises to five LED sizes [0, .26, .52, .78, 1]; returns the radius factor (0 = no dot). */
function dotLevel(v: number): number {
  if (v >= 1 - LEVEL_TOLERANCE) return 1;
  if (v >= 0.78 - LEVEL_TOLERANCE) return 0.78;
  if (v >= 0.52 - LEVEL_TOLERANCE) return 0.52;
  if (v >= 0.26 - LEVEL_TOLERANCE) return PINPOINT_RADIUS; // tiny pinpoints
  return 0;
}

export interface FrameState {
  grid: DotGrid;
  tiles: LumTiles;
  leftHand: HandTransform;
  rightHand: HandTransform;
}

/** Draws one frame at loop time t (seconds, any value; wrapped into the loop). */
export function renderFrame(ctx: CanvasRenderingContext2D, state: FrameState, time: number): void {
  const { grid, tiles, leftHand, rightHand } = state;
  const { cols, rows, step, rowStep, radius, seed, mask, fieldX, fieldY } = grid;
  const t = ((time % LOOP_SECONDS) + LOOP_SECONDS) % LOOP_SECONDS;

  updateHand(leftHand, true, t, grid.width, grid.height);
  updateHand(rightHand, false, t, grid.width, grid.height);
  const mLeft = mixAt(t, LEFT_SWITCH[0], LEFT_SWITCH[1]);
  const mRight = mixAt(t, RIGHT_SWITCH[0], RIGHT_SWITCH[1]);
  const tick = Math.floor(t * GLITCH_TICKS_PER_SECOND);
  const shimmerTime = t * SHIMMER_SPEED;
  const halfCols = cols / 2;

  ctx.clearRect(0, 0, grid.width, grid.height);
  ctx.beginPath();
  for (let j = 0; j < rows; j++) {
    const shift = hash(j, tick) > GLITCH_ROW_CHANCE ? Math.round((hash(tick, j) - 0.5) * GLITCH_MAX_SHIFT) : 0;
    const y = (j + 0.5) * rowStep;
    const sampleY = fieldY[j];
    for (let i = 0; i < cols; i++) {
      const k = j * cols + i;
      const attenuation = mask[k];
      if (attenuation <= 0) continue;

      const s = seed[k];
      const m = i < halfCols ? mLeft : mRight;
      const poseB = s < m;
      const sampleX = fieldX[Math.min(cols - 1, Math.max(0, i - shift))];
      // The right hand is drawn last in the original, so it wins where the two tiles overlap.
      let lum = sampleHand(poseB ? tiles.rightB : tiles.rightA, rightHand, sampleX, sampleY);
      if (lum < 0) lum = sampleHand(poseB ? tiles.leftB : tiles.leftA, leftHand, sampleX, sampleY);
      if (lum < 0) continue;

      let v = Math.min(1, (1 - lum - INK_FLOOR) / INK_RANGE);
      if (v <= 0) continue;
      v *= 1 - SHIMMER_DEPTH + SHIMMER_DEPTH * Math.sin(shimmerTime + s * SHIMMER_SPREAD);
      v *= attenuation;
      if (m > 0.001 && m < 0.999) {
        const front = Math.abs(s - m);
        if (front < FRONT_WIDTH) {
          v *= front / FRONT_WIDTH;
          if (hash(i + tick, j) <= FRONT_KEEP_CHANCE) v *= FRONT_THIN;
        }
      }

      const level = dotLevel(v);
      if (level === 0) continue;
      const x = (i + 0.5) * step;
      const r = radius * level;
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, TAU);
    }
  }
  ctx.fill();
}
