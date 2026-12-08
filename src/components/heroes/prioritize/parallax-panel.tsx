"use client";

import { useEffect, useRef, type ReactNode } from "react";

// Share of the remaining distance covered per frame: low = soft, slightly lagging follow.
const EASING = 0.08;
const SETTLE_EPSILON = 0.001;

interface ParallaxPanelProps {
  className: string;
  children: ReactNode;
}

// Writes the eased pointer position (-1..1 on each axis) to --px / --py on the panel; the widgets
// turn it into a depth-scaled shift in CSS. Also pauses the idle float while the tab is hidden.
export function ParallaxPanel({ className, children }: ParallaxPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;

    const onVisibility = () => panel.toggleAttribute("data-paused", document.hidden);
    document.addEventListener("visibilitychange", onVisibility);

    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    if (!motion.matches) {
      return () => document.removeEventListener("visibilitychange", onVisibility);
    }

    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    let frame = 0;

    const tick = () => {
      current.x += (target.x - current.x) * EASING;
      current.y += (target.y - current.y) * EASING;
      panel.style.setProperty("--px", current.x.toFixed(4));
      panel.style.setProperty("--py", current.y.toFixed(4));
      const settled =
        Math.abs(target.x - current.x) < SETTLE_EPSILON && Math.abs(target.y - current.y) < SETTLE_EPSILON;
      frame = settled ? 0 : requestAnimationFrame(tick);
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const onMove = (event: PointerEvent) => {
      const rect = panel.getBoundingClientRect();
      target.x = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1);
      target.y = clamp(((event.clientY - rect.top) / rect.height) * 2 - 1);
      schedule();
    };

    const onLeave = () => {
      target.x = 0;
      target.y = 0;
      schedule();
    };

    panel.addEventListener("pointermove", onMove);
    panel.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(frame);
      panel.removeEventListener("pointermove", onMove);
      panel.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div ref={panelRef} className={className}>
      {children}
    </div>
  );
}

function clamp(value: number) {
  return Math.max(-1, Math.min(1, value));
}
