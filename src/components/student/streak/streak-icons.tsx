// Filled icons for the streak screen, drawn in the rounded style of Material Symbols.

const PATHS = {
  flame:
    "M12 22.5c-4.3 0-7.7-3.2-7.7-7.4 0-2.7 1.4-5 2.9-6.8.6-.7 1.6-.3 1.7.5.2 1.3.7 2.4 1.6 3 .3-3.6 2-6.9 4.8-9.2.6-.5 1.5-.1 1.6.7.1 2.4.9 4.1 2.2 5.8 1.5 1.9 2.6 3.9 2.6 6.4 0 3.9-3.4 7-7.7 7Z",
  flag: "M6 21a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1h7.2a1 1 0 0 1 1 .8l.3 1.2H19a1 1 0 0 1 1 1V15a1 1 0 0 1-1 1h-5.2a1 1 0 0 1-1-.8l-.3-1.2H7v6a1 1 0 0 1-1 1Z",
  bolt: "M10.6 21.3c-.5.6-1.4.2-1.3-.6l.9-6.2H6.3c-.8 0-1.2-.9-.7-1.5l7.8-10.3c.5-.6 1.4-.2 1.3.6l-.9 6.2h3.9c.8 0 1.2.9.7 1.5l-7.8 10.3Z",
  star: "M12 17.3 7.2 20.2c-.7.4-1.6-.2-1.4-1l1.3-5.4-4.2-3.6c-.6-.5-.3-1.5.5-1.6l5.5-.5 2.2-5.1c.3-.7 1.4-.7 1.7 0l2.2 5.1 5.5.5c.8.1 1.1 1.1.5 1.6l-4.2 3.6 1.3 5.4c.2.8-.7 1.4-1.4 1L12 17.3Z",
  book: "M3 6.2c0-.6.4-1.1 1-1.3C6.8 4 9.5 4.3 11 5.4v14.1c-1.6-1-4.2-1.3-7-.4-.5.2-1-.2-1-.8V6.2Zm10-.8c1.5-1.1 4.2-1.4 7-.5.6.2 1 .7 1 1.3v12.1c0 .6-.5 1-1 .8-2.8-.9-5.4-.6-7 .4V5.4Z",
  cards: "M8 4h11a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm-4 4a1 1 0 0 1 1 1v9a1 1 0 0 0 1 1h10a1 1 0 1 1 0 2H6a3 3 0 0 1-3-3V9a1 1 0 0 1 1-1Z",
  trophy:
    "M7 3h10a1 1 0 0 1 1 1v1h2a1 1 0 0 1 1 1v1.5a4.5 4.5 0 0 1-4.1 4.5A6 6 0 0 1 13 15.9V18h3a1 1 0 1 1 0 2H8a1 1 0 1 1 0-2h3v-2.1A6 6 0 0 1 7.1 12 4.5 4.5 0 0 1 3 7.5V6a1 1 0 0 1 1-1h2V4a1 1 0 0 1 1-1Zm-1 4H5v.5a2.5 2.5 0 0 0 1.3 2.2A6 6 0 0 1 6 8V7Zm12 0v1c0 .6-.1 1.2-.3 1.7A2.5 2.5 0 0 0 19 7.5V7h-1Z",
} as const;

export type StreakIconName = keyof typeof PATHS;

export function StreakIcon({ name, size = 22, className }: { name: StreakIconName; size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true" className={className}>
      <path d={PATHS[name]} />
    </svg>
  );
}

export function ArrowIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

/** Sara's little pink face for the tip card. */
export function MascotFace() {
  return (
    <svg viewBox="0 0 48 48" width={44} height={44} aria-hidden="true" className="shrink-0">
      <defs>
        <linearGradient id="streak-mascot" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff9ec0" />
          <stop offset="1" stopColor="#d93a6f" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="22" fill="url(#streak-mascot)" />
      <circle cx="17" cy="21" r="2.6" fill="#3b0a1c" />
      <circle cx="31" cy="21" r="2.6" fill="#3b0a1c" />
      <circle cx="13" cy="28" r="3" fill="#fff" opacity="0.35" />
      <circle cx="35" cy="28" r="3" fill="#fff" opacity="0.35" />
      <path d="M18 29c3.4 3.6 8.6 3.6 12 0" fill="none" stroke="#3b0a1c" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}
