"use client";
import { speakSpanish, useSpeechSupported } from "@/lib/practice/speech";

/** Reads a Spanish word aloud with the browser's voice. Hidden where speech is unavailable. */
export function SpeakButton({ text, label, className = "" }: { text: string; label: string; className?: string }) {
  const supported = useSpeechSupported();
  if (!supported) return null;
  const speak = () => speakSpanish(text);

  return (
    <button
      type="button"
      onClick={speak}
      aria-label={`${label}: ${text}`}
      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-rose-700 ring-1 ring-rose-200 transition hover:bg-rose-50 ${className}`}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 rtl:-scale-x-100" aria-hidden="true">
        <path d="M11 5 6 9H3v6h3l5 4V5Zm4.5 3.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
      </svg>
    </button>
  );
}
