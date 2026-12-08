// The 2×2 photo sheet of four isolated hands that the dot matrix samples from.
// Must be fetched with CORS (the proxy answers `Access-Control-Allow-Origin: *`) so its pixels can be read.
export const HAND_SHEET_URL =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261030_025250_100df7b8-31fd-4614-aa4a-c1b7d5b6b273.png&w=1600&q=85";

/** [x, y, w, h] as fractions of the sheet. */
type SheetRect = readonly [number, number, number, number];

const TILE_W = 0.47;
const TILE_H = 0.4;
// Pose A = Adam-style pointing hands (top row); pose B = open reaching hands (bottom row).
export const SHEET_RECTS = {
  leftA: [0, 0.06, TILE_W, TILE_H],
  rightA: [0.53, 0.06, TILE_W, TILE_H],
  leftB: [0, 0.55, TILE_W, TILE_H],
  rightB: [0.53, 0.55, TILE_W, TILE_H],
} as const satisfies Record<string, SheetRect>;

export type TileName = keyof typeof SHEET_RECTS;

/** Original sheet aspect (2688×1520): every tile is drawn at this height/width ratio. */
export const TILE_ASPECT = (TILE_H * 1520) / (TILE_W * 2688);

/** A pre-filtered luminance raster of one tile (0 = black ink, 1 = white paper). */
export interface LumTile {
  width: number;
  height: number;
  data: Float32Array;
}

export type LumTiles = Record<TileName, LumTile>;

const MAX_CHANNEL = 255;
const RGBA = 4;

/**
 * Downscales every tile once (per resize) to roughly the size it occupies in the dot field, so per-frame
 * sampling is a cheap bilinear lookup with no canvas reads and no allocations.
 */
export function buildLumTiles(sheet: HTMLImageElement, width: number, height: number): LumTiles {
  const w = Math.max(2, Math.round(width));
  const h = Math.max(2, Math.round(height));
  const scratch = document.createElement("canvas");
  scratch.width = w;
  scratch.height = h;
  const ctx = scratch.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("2D canvas unavailable");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  const sw = sheet.naturalWidth;
  const sh = sheet.naturalHeight;
  const build = ([x, y, rw, rh]: SheetRect): LumTile => {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(sheet, x * sw, y * sh, rw * sw, rh * sh, 0, 0, w, h);
    const pixels = ctx.getImageData(0, 0, w, h).data;
    const data = new Float32Array(w * h);
    for (let k = 0; k < data.length; k++) data[k] = pixels[k * RGBA] / MAX_CHANNEL;
    return { width: w, height: h, data };
  };

  return {
    leftA: build(SHEET_RECTS.leftA),
    rightA: build(SHEET_RECTS.rightA),
    leftB: build(SHEET_RECTS.leftB),
    rightB: build(SHEET_RECTS.rightB),
  };
}
