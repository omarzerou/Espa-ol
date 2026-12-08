"use client";

// A list item that rises into place the first time it scrolls into view.
// Unlike the site-wide [data-reveal] observer, the "shown" flag is React state set after mount,
// so the server HTML and the first client render always match (no hydration mismatch).
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import styles from "./testimonials.module.css";

const REVEAL_MARGIN = "0px 0px -10% 0px";

interface RevealItemProps {
  delayMs?: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

export function RevealItem({ delayMs = 0, className = "", style, children }: RevealItemProps) {
  const ref = useRef<HTMLLIElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    // Watch the whole list, not the item: on phones the notes sit side by side in a swipe row,
    // so the ones off to the side must already be there when you swipe to them.
    const element = ref.current?.parentElement ?? ref.current;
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
    <li
      ref={ref}
      data-shown={shown ? "" : undefined}
      style={{ ...style, ["--reveal-delay" as string]: `${delayMs}ms` }}
      className={`${styles.reveal} ${className}`}
    >
      {children}
    </li>
  );
}
