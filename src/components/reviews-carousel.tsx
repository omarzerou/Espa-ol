"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { StarIcon } from "./icons";

interface Review {
  text: string;
  dir: string;
}

interface CarouselLabels {
  region: string;
  pause: string;
  play: string;
  prev: string;
  next: string;
  rating: string;
}

interface ReviewsCarouselProps {
  reviews: readonly Review[];
  author: string;
  labels: CarouselLabels;
}

// The list is rendered several times so the strip never runs out of cards.
// We start in the middle copy and silently jump by one copy width when idle:
// because every copy is identical, the jump is invisible and the loop is endless.
const COPIES = 5;
const START_COPY = 2;
const SPEED_PX_PER_SECOND = 34;
const HOVER_SPEED_RATIO = 0.3; // slow down (not stop) on hover so the text stays readable
const SPEED_EASING_PER_SECOND = 3;
const RESUME_AFTER_MS = 2500; // after a swipe, drag, wheel or arrow click
const CARD_STEP_FALLBACK_PX = 336;

export function ReviewsCarousel({ reviews, author, labels }: ReviewsCarouselProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const firstCopyRef = useRef<HTMLUListElement>(null);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const hoveringRef = useRef(false);
  const dragRef = useRef<{ startX: number; startScroll: number } | null>(null);
  const resumeAtRef = useRef(0);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const scroller = scrollerRef.current;
    const firstCopy = firstCopyRef.current;
    if (!scroller || !firstCopy) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const copyWidth = () => firstCopy.getBoundingClientRect().width;
    let position = copyWidth() * START_COPY;
    scroller.scrollLeft = position;
    let speed = 0;
    let last = performance.now();
    let visible = true;
    let frame = 0;

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    observer.observe(scroller);

    // Keeps the position inside the middle copy, so there is always room to scroll both ways.
    const wrapPosition = () => {
      const width = copyWidth();
      if (width <= 0) return false;
      const before = position;
      while (position < width) position += width;
      while (position >= width * 2) position -= width;
      return position !== before;
    };

    const tick = (now: number) => {
      const elapsed = Math.min((now - last) / 1000, 0.1);
      last = now;
      frame = requestAnimationFrame(tick);
      if (!visible) return;

      // The person scrolled (finger, trackpad, keyboard or arrows): follow them.
      if (Math.abs(scroller.scrollLeft - position) > 1.5) position = scroller.scrollLeft;

      const userIsInControl = dragRef.current !== null || now < resumeAtRef.current;
      if (userIsInControl) {
        speed = 0; // never write scrollLeft while the person is scrolling, or momentum breaks
        return;
      }

      const stopped = reduceMotion || pausedRef.current;
      const target = stopped ? 0 : hoveringRef.current ? SPEED_PX_PER_SECOND * HOVER_SPEED_RATIO : SPEED_PX_PER_SECOND;
      speed += (target - speed) * Math.min(1, elapsed * SPEED_EASING_PER_SECOND);
      position += speed * elapsed;
      const wrapped = wrapPosition();
      if (speed > 0.05 || wrapped) scroller.scrollLeft = position;
    };
    frame = requestAnimationFrame(tick);

    const markInteraction = () => {
      resumeAtRef.current = performance.now() + RESUME_AFTER_MS;
    };
    // Momentum scrolling keeps firing scroll events: keep waiting until it settles.
    const onScroll = () => {
      if (resumeAtRef.current > performance.now()) markInteraction();
    };
    const interactionEvents = ["touchstart", "wheel", "keydown"] as const;
    interactionEvents.forEach((name) => scroller.addEventListener(name, markInteraction, { passive: true }));
    scroller.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      interactionEvents.forEach((name) => scroller.removeEventListener(name, markInteraction));
      scroller.removeEventListener("scroll", onScroll);
    };
  }, []);

  const scrollByCard = (direction: 1 | -1) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const card = scroller.querySelector("li");
    const step = card ? card.getBoundingClientRect().width + 16 : CARD_STEP_FALLBACK_PX;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    resumeAtRef.current = performance.now() + RESUME_AFTER_MS;
    scroller.scrollBy({ left: direction * step, behavior: reduceMotion ? "auto" : "smooth" });
  };

  // Mouse drag (touch screens already swipe natively).
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    dragRef.current = { startX: event.clientX, startScroll: event.currentTarget.scrollLeft };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    event.currentTarget.scrollLeft = drag.startScroll - (event.clientX - drag.startX);
  };
  const endDrag = () => {
    if (!dragRef.current) return;
    dragRef.current = null;
    resumeAtRef.current = performance.now() + RESUME_AFTER_MS;
  };

  return (
    <div role="region" aria-roledescription="carousel" aria-label={labels.region}>
      {/* The strip is always laid out left to right; each card keeps its own text direction. */}
      <div
        ref={scrollerRef}
        dir="ltr"
        tabIndex={0}
        aria-label={labels.region}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") hoveringRef.current = true;
        }}
        onPointerLeave={() => {
          hoveringRef.current = false;
          endDrag();
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        className="flex cursor-grab overflow-x-auto overscroll-x-contain py-3 select-none [scrollbar-width:none] active:cursor-grabbing [mask-image:linear-gradient(to_right,transparent,#000_4%,#000_96%,transparent)] [&::-webkit-scrollbar]:hidden"
      >
        {Array.from({ length: COPIES }, (_, copy) => (
          <ul key={copy} ref={copy === 0 ? firstCopyRef : undefined} aria-hidden={copy !== START_COPY} className="flex flex-none gap-4 pe-4">
            {reviews.map((review) => (
              <ReviewCard key={review.text} review={review} author={author} ratingLabel={labels.rating} />
            ))}
          </ul>
        ))}
      </div>

      <div dir="ltr" className="mt-6 flex items-center justify-center gap-3">
        <RoundButton label={labels.prev} onClick={() => scrollByCard(-1)}>
          <ArrowIcon pointsLeft />
        </RoundButton>
        <button
          type="button"
          onClick={() => setPaused((value) => !value)}
          aria-pressed={paused}
          className="flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-ink shadow-sm ring-1 ring-line transition-colors hover:text-brand-dark hover:ring-brand/40 motion-reduce:hidden"
        >
          {paused ? <PlayIcon /> : <PauseIcon />}
          <span dir="auto">{paused ? labels.play : labels.pause}</span>
        </button>
        <RoundButton label={labels.next} onClick={() => scrollByCard(1)}>
          <ArrowIcon />
        </RoundButton>
      </div>
    </div>
  );
}

function ReviewCard({ review, author, ratingLabel }: { review: Review; author: string; ratingLabel: string }) {
  return (
    <li className="flex w-[17.5rem] flex-none flex-col rounded-3xl bg-white p-6 shadow-[0_1px_2px_rgb(35_26_32/0.06),0_8px_24px_-12px_rgb(35_26_32/0.18)] ring-1 ring-line sm:w-80">
      <div className="flex gap-0.5 text-star" role="img" aria-label={ratingLabel}>
        {Array.from({ length: 5 }, (_, star) => (
          <StarIcon key={star} />
        ))}
      </div>
      <blockquote dir={review.dir === "ltr" ? "ltr" : "rtl"} className="mt-4 flex-1 text-[0.95rem] leading-relaxed text-ink">
        {review.text}
      </blockquote>
      <div dir="auto" className="mt-5 flex items-center gap-3 border-t border-line pt-4">
        <span aria-hidden="true" className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-brand-soft text-brand-dark">
          <PersonIcon />
        </span>
        <p dir="auto" className="text-sm font-bold text-muted">
          {author}
        </p>
      </div>
    </li>
  );
}

function RoundButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink shadow-sm ring-1 ring-line transition-colors hover:text-brand-dark hover:ring-brand/40"
    >
      {children}
    </button>
  );
}

// Physical arrows: the strip moves the same way in both languages.
function ArrowIcon({ pointsLeft = false }: { pointsLeft?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className={`h-5 w-5 ${pointsLeft ? "rotate-180" : ""}`}>
      <path d="M8 5l5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PersonIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="h-5 w-5 fill-current">
      <circle cx="10" cy="7" r="3.2" />
      <path d="M3.8 16.5a6.2 6.2 0 0112.4 0z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4 fill-current">
      <rect x="5" y="4" width="3.5" height="12" rx="1" />
      <rect x="11.5" y="4" width="3.5" height="12" rx="1" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4 fill-current">
      <path d="M6 4.5v11l9-5.5-9-5.5z" />
    </svg>
  );
}
