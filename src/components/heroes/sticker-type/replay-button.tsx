"use client";

import { useIntro } from "./intro-context";

// Icon-only "replay": restarts the loader + letter intro (the reference's REPLAY button).
export function ReplayButton({ label }: { label: string }) {
  const { replay } = useIntro();
  return (
    <button
      type="button"
      onClick={replay}
      aria-label={label}
      title={label}
      className="group grid size-8 cursor-pointer place-items-center rounded-full text-muted transition-colors duration-200 hover:bg-rose-50 hover:text-rose-700 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-rose-700"
    >
      <svg
        viewBox="0 0 24 24"
        width="16"
        height="16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
        className="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-rotate-45"
      >
        <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" />
        <path d="M4.5 4.5v4h4" />
      </svg>
    </button>
  );
}
