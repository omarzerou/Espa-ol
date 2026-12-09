import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { PRACTICE_COPY } from "@/i18n/app/practice-copy";

const CARD = "flex items-center gap-4 rounded-[28px] bg-white p-5 ring-1 ring-rose-100 transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-20px_rgb(136_19_55/0.5)] motion-reduce:hover:translate-y-0";
const fill = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ""));

function Sticker({ name }: { name: string }) {
  return (
    <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-50 to-peach">
      {/* eslint-disable-next-line @next/next/no-img-element -- local SVG sticker */}
      <img src={`/stickers/${name}.svg`} alt="" width={34} height={34} />
    </span>
  );
}

/** Daily challenge: open it, or show today's score once done. */
export function ChallengeCard({ lang, score }: { lang: Locale; score: number | null }) {
  const copy = PRACTICE_COPY[lang].challenge;
  const done = score !== null;
  return (
    <Link href={`/${lang}/app/challenge`} className={`${CARD} ${done ? "bg-mint/50" : ""}`}>
      <Sticker name={done ? "check-mark-button" : "stopwatch"} />
      <span className="min-w-0 flex-1">
        <span className="block text-[15.5px] font-semibold text-rose-900">{copy.title}</span>
        <span className="block text-[13px] text-muted">{done ? fill(copy.done, { score }) : copy.text}</span>
      </span>
      <span aria-hidden="true" className="text-[20px] text-rose-400 rtl:rotate-180">›</span>
    </Link>
  );
}

/** Words to review today. */
export function ReviewCard({ lang, due }: { lang: Locale; due: number }) {
  const copy = PRACTICE_COPY[lang].review;
  return (
    <Link href={`/${lang}/app/review`} className={CARD}>
      <Sticker name="books" />
      <span className="min-w-0 flex-1">
        <span className="block text-[15.5px] font-semibold text-rose-900">{copy.card}</span>
        <span className="block text-[13px] text-muted">{due > 0 ? copy.due : copy.cardEmpty}</span>
      </span>
      {due > 0 ? (
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-rose-600 text-[14px] font-bold text-white tabular-nums">{due}</span>
      ) : (
        <span aria-hidden="true" className="text-[20px] text-rose-400 rtl:rotate-180">›</span>
      )}
    </Link>
  );
}
