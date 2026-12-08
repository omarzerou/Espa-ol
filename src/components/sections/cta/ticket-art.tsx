// SVG artwork for CTA 3 · "Ticket": the die-cut paper silhouette, the passport stamp, the flight route
// and the barcode. Only the artwork lives here; text and buttons stay real HTML on top of it.

type Orientation = "wide" | "tall";

// Wide (desktop) and tall (phone) ticket geometry. The tear line sits at `split`.
const TICKET_GEOMETRY = {
  wide: { w: 960, h: 330, split: 690 },
  tall: { w: 360, h: 540, split: 330 },
} as const;

const CORNER = 26;
const NOTCH = 15;

function silhouette(orientation: Orientation): string {
  const { w, h, split } = TICKET_GEOMETRY[orientation];
  const r = CORNER;
  const n = NOTCH;
  if (orientation === "wide") {
    return [
      `M ${r} 0 H ${split - n} A ${n} ${n} 0 0 0 ${split + n} 0 H ${w - r}`,
      `A ${r} ${r} 0 0 1 ${w} ${r} V ${h - r} A ${r} ${r} 0 0 1 ${w - r} ${h}`,
      `H ${split + n} A ${n} ${n} 0 0 0 ${split - n} ${h} H ${r}`,
      `A ${r} ${r} 0 0 1 0 ${h - r} V ${r} A ${r} ${r} 0 0 1 ${r} 0 Z`,
    ].join(" ");
  }
  return [
    `M ${r} 0 H ${w - r} A ${r} ${r} 0 0 1 ${w} ${r} V ${split - n}`,
    `A ${n} ${n} 0 0 0 ${w} ${split + n} V ${h - r} A ${r} ${r} 0 0 1 ${w - r} ${h} H ${r}`,
    `A ${r} ${r} 0 0 1 0 ${h - r} V ${split + n} A ${n} ${n} 0 0 0 0 ${split - n}`,
    `V ${r} A ${r} ${r} 0 0 1 ${r} 0 Z`,
  ].join(" ");
}

// Fine engraved waves, like the security print on a banknote or a boarding pass.
function guilloche(width: number, top: number, lines: number): string[] {
  const period = 64;
  return Array.from({ length: lines }, (_, index) => {
    const y = top + index * 7;
    const amp = 5 + (index % 3);
    let d = `M -${period} ${y} q ${period / 4} -${amp} ${period / 2} 0`;
    for (let x = 0; x < width + period * 2; x += period / 2) d += ` t ${period / 2} 0`;
    return d;
  });
}

interface TicketShapeProps {
  orientation: Orientation;
  className?: string;
}

export function TicketShape({ orientation, className = "" }: TicketShapeProps) {
  const { w, h, split } = TICKET_GEOMETRY[orientation];
  const id = `ticket-${orientation}`;
  const shape = silhouette(orientation);
  const wide = orientation === "wide";
  const stub = wide ? { x: split, y: 0, width: w - split, height: h } : { x: 0, y: split, width: w, height: h - split };
  const tear = wide
    ? { x1: split, y1: NOTCH + 12, x2: split, y2: h - NOTCH - 12 }
    : { x1: NOTCH + 12, y1: split, x2: w - NOTCH - 12, y2: split };
  const waves = guilloche(wide ? split : w, wide ? 22 : 18, 9);

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className={`absolute inset-0 h-full w-full overflow-visible ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${id}-paper`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#FFF9FB" />
        </linearGradient>
        <linearGradient id={`${id}-stub`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFF1F5" />
          <stop offset="1" stopColor="#FCE4EC" />
        </linearGradient>
        <linearGradient id={`${id}-fade`} x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity="1" />
        </linearGradient>
        <mask id={`${id}-waves`}>
          <rect width={w} height={h} fill={`url(#${id}-fade)`} />
        </mask>
        <clipPath id={`${id}-clip`}>
          <path d={shape} />
        </clipPath>
        <filter id={`${id}-shadow`} x="-10%" y="-15%" width="120%" height="150%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#5E1631" floodOpacity="0.06" />
          <feDropShadow dx="0" dy="26" stdDeviation="26" floodColor="#5E1631" floodOpacity="0.16" />
        </filter>
      </defs>

      <path d={shape} fill={`url(#${id}-paper)`} filter={`url(#${id}-shadow)`} />
      <g clipPath={`url(#${id}-clip)`}>
        <g mask={`url(#${id}-waves)`} fill="none" stroke="#F7C6D6" strokeWidth="0.8">
          {waves.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
        <rect {...stub} fill={`url(#${id}-stub)`} />
      </g>
      <path d={shape} fill="none" stroke="#F3DDE5" strokeWidth="1" />
      <line {...tear} stroke="#E9C9D5" strokeWidth="3" strokeLinecap="round" strokeDasharray="0 9" />
    </svg>
  );
}

// The dotted flight route between the two cities, with a small airliner at its top.
export function FlightRoute() {
  return (
    <span className="relative block h-11 min-w-16 flex-1" aria-hidden="true">
      <svg viewBox="0 0 200 44" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
        <path
          d="M 6 36 Q 100 -6 194 36"
          fill="none"
          stroke="#E58AAA"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeDasharray="0 6"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <svg viewBox="0 0 10 10" className="absolute -start-1 top-[30px] size-2.5">
        <circle cx="5" cy="5" r="3.5" fill="#fff" stroke="#D6336C" strokeWidth="1.6" />
      </svg>
      <svg viewBox="0 0 10 10" className="absolute -end-1 top-[30px] size-2.5">
        <circle cx="5" cy="5" r="4" fill="#D6336C" />
      </svg>
      <svg viewBox="-12 -10 24 20" className="absolute inset-x-0 top-[2px] mx-auto h-5 w-6 rtl:-scale-x-100">
        <g fill="#D6336C">
          <path d="M -9 -1.3 H 4 Q 9.5 -1.3 10 0 Q 9.5 1.3 4 1.3 H -9 Z" />
          <path d="M -0.5 -1.2 L -5 -8.5 H -2.6 L 4.2 -1.2 Z" />
          <path d="M -0.5 1.2 L -5 8.5 H -2.6 L 4.2 1.2 Z" />
          <path d="M -7.6 -1.2 L -10 -4.6 H -8.5 L -5.6 -1.2 Z" />
          <path d="M -7.6 1.2 L -10 4.6 H -8.5 L -5.6 1.2 Z" />
        </g>
      </svg>
    </span>
  );
}

// A fixed, hand-set barcode (the same on server and client: no randomness).
const BARS = [2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 1, 1, 3, 2, 1, 2, 1, 3, 1, 1, 2, 1, 2, 3, 1, 1, 2, 1, 1, 2, 3, 1, 2, 1];

function barRects(): { rects: { x: number; width: number }[]; total: number } {
  const rects: { x: number; width: number }[] = [];
  let x = 0;
  BARS.forEach((width, index) => {
    if (index % 2 === 0) rects.push({ x, width });
    x += width + (index % 3 === 0 ? 2 : 1.4);
  });
  return { rects, total: x };
}

export function TicketBarcode({ code }: { code: string }) {
  const { rects, total } = barRects();
  return (
    <svg viewBox={`0 0 ${total} 40`} className="h-9 w-36" aria-hidden="true">
      {rects.map((rect) => (
        <rect key={rect.x} x={rect.x} y="0" width={rect.width} height="30" fill="#5E1631" opacity="0.88" />
      ))}
      <text x={total / 2} y="39" textAnchor="middle" fill="#8A6B78" style={{ fontFamily: "var(--font-plex-mono), monospace" }} fontSize="6" letterSpacing="1.4">
        {code}
      </text>
    </svg>
  );
}
