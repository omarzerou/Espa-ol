// Small inline icons for the Prioritize hero (24-grid, 1.5px strokes, round caps).

interface BrandMarkProps {
  size: number;
  className?: string;
}

const MARK_RADIUS_RATIO = 0.28;
const MARK_GLYPH_RATIO = 0.66;

// Rose rounded square with a white "ñ", Spanish's signature letter.
export function BrandMark({ size, className = "" }: BrandMarkProps) {
  return (
    <span
      aria-hidden
      className={`relative inline-grid shrink-0 place-items-center bg-rose-600 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_1px_2px_rgb(142_29_72/0.25)] ${className}`}
      style={{ width: size, height: size, borderRadius: size * MARK_RADIUS_RATIO }}
    >
      <span
        className="font-[family-name:var(--font-inter)] leading-none font-bold"
        // The tilde makes the glyph top-heavy: nudge it down a hair so it reads optically centred.
        style={{ fontSize: size * MARK_GLYPH_RATIO, translate: `0 ${size * -0.02}px` }}
      >
        ñ
      </span>
    </span>
  );
}

export function CheckIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path d="M6.5 12.5l3.5 3.5 7.5-8" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ClockIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <circle cx="12" cy="12" r="8.25" stroke="currentColor" strokeWidth="1.75" />
      <path d="M12 7.75V12l2.75 1.75" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function GlobeIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <circle cx="12" cy="12" r="8.75" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M3.5 12h17M12 3.25c2.3 2.4 3.45 5.3 3.45 8.75S14.3 18.35 12 20.75M12 3.25C9.7 5.65 8.55 8.55 8.55 12s1.15 6.35 3.45 8.75"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

// Map pin seen from above: glossy rose head with a soft contact shadow.
export function PinIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <defs>
        <radialGradient id="prioritize-pin-head" cx="38%" cy="32%" r="70%">
          <stop offset="0" stopColor="#faa9c6" />
          <stop offset="0.45" stopColor="#e3508a" />
          <stop offset="1" stopColor="#8e1d48" />
        </radialGradient>
      </defs>
      <ellipse cx="13.6" cy="15.4" rx="6" ry="4.2" fill="rgb(94 22 49 / 0.22)" />
      <circle cx="12" cy="11" r="6.25" fill="url(#prioritize-pin-head)" />
      <ellipse cx="10" cy="8.6" rx="2.1" ry="1.4" fill="white" fillOpacity="0.55" />
    </svg>
  );
}
