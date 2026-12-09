"use client";
import { useEffect } from "react";

/** The home streams in after navigation, so a link like /app#logros arrives before its
 *  section exists: once mounted, scroll to the section the address names. */
export function ScrollToHash() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, []);
  return null;
}
