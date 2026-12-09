import Link from "next/link";
import { Icon } from "@/components/app-shell/icons";
import { MagicCard } from "@/components/student/learn/magic";
import { TILE } from "@/components/student/learn/dashboard-cards";
import type { Locale } from "@/i18n/config";
import { PRACTICE_COPY } from "@/i18n/app/practice-copy";

const fill = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ""));

function Row({ href, icon, title, text, done, badge }: { href: string; icon: "timer" | "cards" | "check"; title: string; text: string; done?: boolean; badge?: number }) {
  return (
    <MagicCard className={`${TILE} p-0 md:p-0 ${done ? "bg-mint/40" : ""}`}>
      <Link href={href} className="flex items-center gap-4 p-5">
        <span className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${done ? "bg-mint text-mint-ink" : "bg-rose-50 text-rose-600"}`}>
          <Icon name={icon} className="h-6 w-6" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15.5px] font-semibold text-rose-950">{title}</span>
          <span className="block text-[13px] text-muted">{text}</span>
        </span>
        {badge ? (
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-rose-600 text-[14px] font-semibold text-white tabular-nums">{badge}</span>
        ) : (
          <Icon name="arrow" className="h-5 w-5 shrink-0 text-rose-300 rtl:-scale-x-100" />
        )}
      </Link>
    </MagicCard>
  );
}

/** Daily challenge: open it, or show today's score once done. */
export function ChallengeCard({ lang, score }: { lang: Locale; score: number | null }) {
  const copy = PRACTICE_COPY[lang].challenge;
  const done = score !== null;
  return <Row href={`/${lang}/app/challenge`} icon={done ? "check" : "timer"} title={copy.title} text={done ? fill(copy.done, { score }) : copy.text} done={done} />;
}

/** Words to review today. */
export function ReviewCard({ lang, due }: { lang: Locale; due: number }) {
  const copy = PRACTICE_COPY[lang].review;
  return <Row href={`/${lang}/app/review`} icon="cards" title={copy.card} text={due > 0 ? copy.due : copy.cardEmpty} badge={due > 0 ? due : undefined} />;
}
