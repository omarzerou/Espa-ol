"use client";

import { useEffect, useRef, useState } from "react";
import { createDotGrid } from "./dot-grid";
import { HAND_SHEET_URL, buildLumTiles } from "./hand-sheet";
import { createHandTransform, renderFrame, tileFieldSize, type FrameState } from "./dot-renderer";

const DOT_COLOR = "#1f1a1d"; // --color-ink
const MAX_DPR = 2;
// Seconds; caps the jump after a stalled frame (pauses already restart the clock), yet keeps real time
// when the browser throttles rAF to a few frames per second.
const MAX_FRAME_DELTA = 0.5;

// Live LED dot-matrix of two hands reaching toward each other (decorative; the copy carries the meaning).
export function DotHandsCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const leftHand = createHandTransform();
    const rightHand = createHandTransform();
    let sheet: HTMLImageElement | null = null;
    let state: FrameState | null = null;
    let elapsed = 0;
    let lastNow = 0;
    let frameId = 0;
    let onScreen = true;
    let disposed = false;

    const draw = () => {
      if (state) renderFrame(ctx, state, elapsed);
    };

    const layout = () => {
      if (!sheet) return;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (width === 0 || height === 0) return;
      const dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = DOT_COLOR;
      const grid = createDotGrid(width, height);
      const size = tileFieldSize(grid);
      try {
        state = { grid, tiles: buildLumTiles(sheet, size.width, size.height), leftHand, rightHand };
      } catch {
        // Pixels unreadable (e.g. CORS refused): keep the canvas empty; the hero is complete without it.
        sheet = null;
        state = null;
        return;
      }
      draw();
    };

    const tick = (now: number) => {
      frameId = 0;
      if (disposed || reducedMotion || document.hidden || !onScreen || !state) return;
      elapsed += lastNow ? Math.min(MAX_FRAME_DELTA, (now - lastNow) / 1000) : 0;
      lastNow = now;
      draw();
      frameId = requestAnimationFrame(tick);
    };

    const start = () => {
      if (frameId || reducedMotion || document.hidden || !onScreen || !state) return;
      lastNow = 0;
      frameId = requestAnimationFrame(tick);
    };

    const resizeObserver = new ResizeObserver(() => {
      layout();
      start();
    });
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      onScreen = entry?.isIntersecting ?? true;
      start();
    });
    const onVisibility = () => start();

    const image = new Image();
    image.crossOrigin = "anonymous";
    image.decoding = "async";
    image.onload = () => {
      if (disposed) return;
      sheet = image;
      layout();
      if (!state) return;
      setReady(true);
      start();
    };
    // A failed load simply leaves the canvas empty: the copy and layout do not depend on it.
    image.onerror = () => {
      sheet = null;
    };
    image.src = HAND_SHEET_URL;

    resizeObserver.observe(canvas);
    intersectionObserver.observe(canvas);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      disposed = true;
      if (frameId) cancelAnimationFrame(frameId);
      image.onload = null;
      image.onerror = null;
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-0 block size-full transition-opacity duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
        ready ? "opacity-100" : "opacity-0"
      }`}
    />
  );
}
