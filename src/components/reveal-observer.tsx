"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const REVEAL_MARGIN = "0px 0px -10% 0px"; // start a little before the element is fully on screen

// Mounted once in the layout: marks every [data-reveal] element as revealed the first time it scrolls into view.
// The animation itself lives in globals.css, so server components only need the data attribute.
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-revealed])");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.setAttribute("data-revealed", "");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: REVEAL_MARGIN },
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
