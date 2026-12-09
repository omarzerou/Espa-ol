"use client";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { Icon } from "@/components/app-shell/icons";
import styles from "./magic.module.css";

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Counts up from 0 to `value` when it scrolls into view (after Magic UI's NumberTicker). */
export function NumberTicker({ value, className = "" }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || value <= 0 || reducedMotion()) return;
    const format = new Intl.NumberFormat("en-US");
    let frame = 0;
    const run = () => {
      const start = performance.now();
      const duration = Math.min(1600, 600 + value * 8);
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        el.textContent = format.format(Math.round(value * (1 - Math.pow(1 - t, 4))));
        if (t < 1) frame = requestAnimationFrame(step);
      };
      el.textContent = "0";
      frame = requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        io.disconnect();
        run();
      }
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);
  return (
    <span ref={ref} dir="ltr" className={`tabular-nums ${className}`}>
      {value.toLocaleString("en-US")}
    </span>
  );
}

/** Card with a rose spotlight that follows the pointer (after Magic UI's MagicCard). */
export function MagicCard({ className = "", style, children }: { className?: string; style?: CSSProperties; children: ReactNode }) {
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - box.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - box.top}px`);
  };
  return (
    <div onPointerMove={move} style={style} className={`${styles.magic} ${className}`}>
      {children}
    </div>
  );
}

/** Light running around the parent's rounded border (after Magic UI's BorderBeam). */
export function BorderBeam() {
  return (
    <div className={styles.beamFrame} aria-hidden="true">
      <div className={styles.beam} />
    </div>
  );
}

interface ExpandableWordProps {
  es: string;
  ar: string;
  example: string;
  exampleAr?: string;
  labels: { title: string; more: string; less: string };
  speak?: ReactNode;
}

/** Word of the day that unfolds to show the example (after Cult UI's Expandable card). */
export function ExpandableWord({ es, ar, example, exampleAr, labels, speak }: ExpandableWordProps) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-rose-500">{labels.title}</p>
          <p className="mt-1.5 font-[family-name:var(--font-jakarta)] text-[28px] font-semibold leading-none tracking-tight text-rose-950" lang="es" dir="ltr">{es}</p>
          <p className="mt-1.5 w-fit text-[16px] text-muted" lang="ar" dir="rtl">{ar}</p>
        </div>
        {speak}
      </div>
      <div className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className="overflow-hidden">
          <div className="mt-4 space-y-1.5 rounded-2xl bg-rose-50/70 px-4 py-3">
            <p className="text-[15px] text-rose-950" lang="es" dir="ltr">{example}</p>
            {exampleAr ? <p className="w-fit text-[14px] text-muted" lang="ar" dir="rtl">{exampleAr}</p> : null}
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="mt-3 inline-flex items-center gap-1 text-[13px] font-medium text-rose-700 hover:text-rose-900"
      >
        {open ? labels.less : labels.more}
        <Icon name="chevronDown" className={`h-4 w-4 transition-transform duration-300 motion-reduce:transition-none ${open ? "rotate-180" : ""}`} />
      </button>
    </div>
  );
}

const CONFETTI_COLORS = ["#e11d48", "#f43f5e", "#fb7185", "#fda4af", "#fb923c", "#fcd34d", "#ffffff"];
const CONFETTI_PIECES = 160;
const CONFETTI_MS = 3200;

/** One burst of confetti from both lower corners (after Magic UI's Confetti). */
export function Confetti() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || reducedMotion()) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.scale(dpr, dpr);
    const w = window.innerWidth;
    const h = window.innerHeight;
    const pieces = Array.from({ length: CONFETTI_PIECES }, (_, i) => {
      const left = i % 2 === 0;
      const angle = (left ? -60 : -120) * (Math.PI / 180) + (Math.random() - 0.5) * 0.9;
      const speed = 9 + Math.random() * 9;
      return {
        x: left ? 0 : w,
        y: h * 0.85,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 5 + Math.random() * 6,
        rot: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 0.3,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      };
    });
    const start = performance.now();
    let frame = 0;
    const draw = (now: number) => {
      const elapsed = now - start;
      ctx.clearRect(0, 0, w, h);
      ctx.globalAlpha = Math.max(0, 1 - elapsed / CONFETTI_MS);
      for (const p of pieces) {
        p.vy += 0.28;
        p.vx *= 0.985;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.spin;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      }
      if (elapsed < CONFETTI_MS) frame = requestAnimationFrame(draw);
      else ctx.clearRect(0, 0, w, h);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);
  return <canvas ref={ref} className={styles.confetti} aria-hidden="true" />;
}
