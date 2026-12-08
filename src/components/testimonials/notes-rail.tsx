"use client";

// The row of notes. Desktop: a plain 4-column grid. Phones: a swipeable row, one note per swipe,
// with dots underneath that show where you are and jump to a note when tapped.
//
// The swipe is handled here (pointer events) instead of relying on native horizontal scrolling:
// that way a finger, a mouse in a narrow window and devtools' touch emulation all behave the same,
// the note follows the finger, and each swipe moves exactly one note (RTL aware). Vertical moves
// stay with the browser (touch-action: pan-y), so the page still scrolls normally.
import { Children, useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";

const DESKTOP_QUERY = "(min-width: 1024px)"; // lg: the row becomes a grid, no swiping
const DRAG_START_PX = 6;
const SWIPE_MIN_PX = 40;
const SNAP_RESTORE_MS = 600;

interface Drag {
  pointerId: number;
  x: number;
  startScroll: number;
  startIndex: number;
  moved: boolean;
}

interface NotesRailProps {
  /** Accessible names for the dots, e.g. "1 / 4". */
  dotLabels: readonly string[];
  className: string;
  children: ReactNode;
}

export function NotesRail({ dotLabels, className, children }: NotesRailProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const dragRef = useRef<Drag | null>(null);
  const restoreTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const count = Children.count(children);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    let frame = 0;
    // The note whose centre is closest to the row's centre is the current one.
    const update = () => {
      frame = 0;
      const middle = list.getBoundingClientRect().left + list.clientWidth / 2;
      let best = 0;
      let bestDistance = Infinity;
      Array.from(list.children).forEach((item, index) => {
        const box = item.getBoundingClientRect();
        const distance = Math.abs(box.left + box.width / 2 - middle);
        if (distance < bestDistance) {
          bestDistance = distance;
          best = index;
        }
      });
      activeRef.current = best;
      setActive(best);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    list.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      list.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
      clearTimeout(restoreTimer.current);
    };
  }, []);

  const goTo = (index: number) => {
    const list = listRef.current;
    const item = list?.children[index];
    if (!list || !item) return;
    // Scroll only the row (never the page), so the note lands in the middle.
    const listBox = list.getBoundingClientRect();
    const itemBox = item.getBoundingClientRect();
    const offset = itemBox.left + itemBox.width / 2 - (listBox.left + list.clientWidth / 2);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollBy({ left: offset, behavior: reduceMotion ? "auto" : "smooth" });
  };

  // While dragging, snapping is off so the row follows the finger exactly; it comes back once the
  // row has glided to the chosen note.
  const setSnap = (on: boolean) => {
    const list = listRef.current;
    if (!list) return;
    clearTimeout(restoreTimer.current);
    if (on) restoreTimer.current = setTimeout(() => (list.style.scrollSnapType = ""), SNAP_RESTORE_MS);
    else list.style.scrollSnapType = "none";
  };

  const onPointerDown = (event: PointerEvent<HTMLUListElement>) => {
    if (event.button !== 0 || window.matchMedia(DESKTOP_QUERY).matches) return;
    dragRef.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      startScroll: event.currentTarget.scrollLeft,
      startIndex: activeRef.current,
      moved: false,
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLUListElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    if (!drag.moved) {
      if (Math.abs(dx) < DRAG_START_PX) return;
      drag.moved = true;
      setSnap(false);
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    event.currentTarget.scrollLeft = drag.startScroll - dx;
  };

  const endDrag = (event: PointerEvent<HTMLUListElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    if (!drag.moved) return;
    const dx = event.clientX - drag.x;
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    // Finger to the left shows what lies to the right: the previous note in RTL, the next in LTR.
    let target = drag.startIndex;
    if (event.type !== "pointercancel" && Math.abs(dx) >= SWIPE_MIN_PX) {
      const towardsLeft = dx < 0;
      target += towardsLeft === rtl ? -1 : 1;
    }
    target = Math.max(0, Math.min(count - 1, target));
    goTo(target);
    setSnap(true);
  };

  return (
    <>
      <ul
        ref={listRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        className={`touch-pan-y select-none lg:touch-auto lg:select-auto ${className}`}
      >
        {children}
      </ul>
      <div className="flex justify-center gap-1 lg:hidden">
        {Array.from({ length: count }, (_, index) => (
          <button
            key={index}
            type="button"
            onClick={() => goTo(index)}
            aria-label={dotLabels[index]}
            aria-current={index === active ? "true" : undefined}
            className="flex h-6 w-6 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-rose-700"
          >
            <span
              className={`block h-1.5 rounded-full transition-[width,background-color] duration-300 ${
                index === active ? "w-5 bg-rose-600" : "w-1.5 bg-rose-200"
              }`}
            />
          </button>
        ))}
      </div>
    </>
  );
}
