"use client";

// The drawn line of "The path". Its "shown" flag is React state set after mount, so the server HTML
// and the first client render always match (no hydration mismatch), then the line draws on scroll.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

const REVEAL_MARGIN = "0px 0px -10% 0px";

interface PathTrackProps {
  className: string;
  style?: CSSProperties;
  children: ReactNode;
}

export function PathTrack({ className, style, children }: PathTrackProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setShown(true);
        observer.disconnect();
      },
      { rootMargin: REVEAL_MARGIN },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} data-shown={shown ? "" : undefined} aria-hidden="true" className={className} style={style}>
      {children}
    </div>
  );
}
