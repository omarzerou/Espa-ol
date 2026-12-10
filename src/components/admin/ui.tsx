import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { ADMIN_COPY } from "@/i18n/app/admin-copy";
import type { Access } from "@/lib/auth/access";
import s from "./admin.module.css";

// Small building blocks shared by the admin pages (glass style of the Admin V1 design).

/** Whole admin page: pink / lilac / peach backdrop with blurred blobs, the rail and the content. */
export function AdminBackdrop({ rail, children }: { rail: ReactNode; children: ReactNode }) {
  return (
    <div className={s.backdrop}>
      <div aria-hidden="true" className={`${s.blob} ${s.blobPink}`} />
      <div aria-hidden="true" className={`${s.blob} ${s.blobLilac}`} />
      <div aria-hidden="true" className={`${s.blob} ${s.blobPeach}`} />
      {rail}
      <main className={s.main}>{children}</main>
    </div>
  );
}

interface TileProps {
  children: ReactNode;
  className?: string;
  /** Seconds before the fade-up starts, to stagger tiles. */
  delay?: number;
  id?: string;
  label?: string;
}

/** Glass card with a soft fade-up. */
export function Tile({ children, className = "", delay = 0, id, label }: TileProps) {
  const style: CSSProperties | undefined = delay ? { animationDelay: `${delay}s` } : undefined;
  return (
    <section id={id} aria-label={label} className={`${s.tile} ${className}`} style={style}>
      {children}
    </section>
  );
}

/** Tile heading with an optional action on the other side. */
export function TileHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <h2 className="text-[15px] font-semibold text-ink">{title}</h2>
      {children}
    </div>
  );
}

/** "Ver todos →" style link; the arrow points the reading way. */
export function GoLink({ href, children, lang }: { href: string; children: ReactNode; lang: Locale }) {
  return (
    <Link href={href} className={`${s.go} text-[12px] font-semibold text-rose-700 hover:underline`}>
      {children} <span className={s.arrow} aria-hidden="true">{lang === "ar" ? "←" : "→"}</span>
    </Link>
  );
}

export function PageHeader({ title, subtitle, pills, children }: { title: string; subtitle?: string; pills?: ReactNode; children?: ReactNode }) {
  return (
    <div className={`${s.fadeUp} flex flex-wrap items-end justify-between gap-4 pb-6 pt-1`}>
      <div className="flex min-w-0 flex-col gap-1.5">
        {pills ? <div className="flex flex-wrap gap-2">{pills}</div> : null}
        <h1 className="text-[34px] font-bold leading-[1.03] tracking-[-0.04em] text-ink md:text-[48px]">{title}</h1>
        {subtitle ? <p className="text-[16px] text-[#6e6e73]">{subtitle}</p> : null}
      </div>
      {children}
    </div>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="mb-3 text-[16px] font-semibold tracking-tight text-ink">{children}</h2>;
}

// Result of the last action, read from ?status= after the redirect.
export function StatusBanner({ lang, status }: { lang: Locale; status?: string | string[] }) {
  const copy = ADMIN_COPY[lang].common;
  if (status === "saved") {
    return <p role="status" className={`${s.glass} ${s.fadeUp} mb-4 rounded-2xl px-4 py-3 text-[14px] font-medium text-[#1E8A4C]`}>✓ {copy.saved}</p>;
  }
  if (status === "error") {
    return <p role="alert" className={`${s.glass} ${s.fadeUp} mb-4 rounded-2xl px-4 py-3 text-[14px] font-medium text-[#D70015]`}>{copy.error}</p>;
  }
  return null;
}

export function StatCard({ label, value, tone = "default" }: { label: string; value: number | string; tone?: "default" | "warn" }) {
  return (
    <div className={`${s.tile} flex flex-col justify-between gap-3 p-[18px]`}>
      <p className="text-[12.5px] text-muted">{label}</p>
      <p className={`text-[30px] font-bold leading-none tracking-[-0.03em] tabular-nums ${tone === "warn" ? "text-[#B7791F]" : "text-ink"}`}>{value}</p>
    </div>
  );
}

export type BadgeTone = "rose" | "mint" | "peach" | "gray" | "ink" | "red" | "violet";
const BADGE_TONES: Record<BadgeTone, string> = {
  rose: "bg-[rgb(217_58_111/0.14)] text-[#C72E63]",
  mint: "bg-[rgb(52_199_89/0.14)] text-[#1E8A4C]",
  peach: "bg-[#FFF1D6] text-[#B7791F]",
  gray: "bg-[rgb(20_20_40/0.06)] text-[#3a3a3c]",
  ink: "bg-ink text-white",
  red: "bg-[rgb(255_59_48/0.12)] text-[#D70015]",
  violet: "bg-[rgb(94_92_230/0.12)] text-[#5E5CE6]",
};

export function Badge({ tone, children }: { tone: BadgeTone; children: ReactNode }) {
  return (
    <span className={`inline-flex h-[22px] items-center whitespace-nowrap rounded-full px-[9px] text-[11.5px] font-semibold ${BADGE_TONES[tone]}`}>
      {children}
    </span>
  );
}

export function AccessBadge({ lang, access }: { lang: Locale; access: Access }) {
  const copy = ADMIN_COPY[lang].common;
  if (access.status === "active" && access.plan) {
    return <Badge tone={access.expiringSoon ? "peach" : "mint"}>{copy.plans[access.plan]}{access.expiringSoon ? ` · ${copy.expiringSoon}` : ""}</Badge>;
  }
  if (access.status === "expired") return <Badge tone="gray">{copy.statuses.expired}</Badge>;
  return <Badge tone="gray">{copy.statuses.none}</Badge>;
}

/** Hidden fields every admin form sends: language and the page to come back to. */
export function FormContext({ lang, back }: { lang: Locale; back: string }) {
  return (
    <>
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="back" value={back} />
    </>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <p className={`${s.tile} px-5 py-8 text-center text-[14.5px] text-subtle`}>{children}</p>;
}

export function LoadingBlock() {
  return <div className={`${s.glass} h-64 animate-pulse rounded-[26px]`} />;
}
