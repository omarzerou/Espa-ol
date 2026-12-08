"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const REVEAL_MARGIN = "0px 0px -10% 0px"; // start a little before the element is fully on screen
const DURATION_MS = 800;
const EASING = "cubic-bezier(0.22, 1, 0.36, 1)"; // --ease-out-soft
const HIDDEN: Keyframe = { opacity: 0, transform: "translateY(24px)", filter: "blur(6px)" };
const SHOWN: Keyframe = { opacity: 1, transform: "none", filter: "none" };

/** Reads the per-element stagger (style="--reveal-delay: 90ms"). */
function revealDelay(element: HTMLElement): number {
  const value = getComputedStyle(element).getPropertyValue("--reveal-delay").trim();
  const ms = Number.parseFloat(value);
  return Number.isFinite(ms) ? ms : 0;
}

// Mounted once in the layout: every [data-reveal] element rises into place the first time it scrolls
// into view. The hidden start state lives in globals.css; the rise is played with element.animate()
// and held with fill "forwards". Nothing is written into the DOM attributes React rendered, so this can
// run before or after a section hydrates without ever causing a hydration mismatch.
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return; // the hidden state only applies with motion allowed

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const element = entry.target as HTMLElement;
          observer.unobserve(element);
          element.animate([HIDDEN, SHOWN], {
            duration: DURATION_MS,
            delay: revealDelay(element),
            easing: EASING,
            fill: "forwards",
          });
        });
      },
      { rootMargin: REVEAL_MARGIN },
    );
    document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((element) => {
      // Skip elements already shown by an earlier pass (their animation is still holding).
      if (element.getAnimations().length === 0) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
