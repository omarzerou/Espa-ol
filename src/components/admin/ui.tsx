import type { ReactNode } from "react";
import base from "@/components/sections/how-it-works/how.module.css";
import type { Locale } from "@/i18n/config";
import { ADMIN_COPY } from "@/i18n/app/admin-copy";
import type { Access } from "@/lib/auth/access";

// Small building blocks shared by the admin pages.

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 pb-5 pt-1">
      <h1 className={`${base.display} text-[28px] text-rose-900 md:text-[34px]`}>{title}</h1>
      {children}
    </div>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="mb-3 text-[16px] font-semibold text-rose-900">{children}</h2>;
}

// Result of the last action, read from ?status= after the redirect.
export function StatusBanner({ lang, status }: { lang: Locale; status?: string | string[] }) {
  const copy = ADMIN_COPY[lang].common;
  if (status === "saved") {
    return <p role="status" className="mb-4 rounded-2xl bg-mint px-4 py-3 text-[14px] text-mint-ink">{copy.saved}</p>;
  }
  if (status === "error") {
    return <p role="alert" className="mb-4 rounded-2xl bg-rose-50 px-4 py-3 text-[14px] text-rose-800 ring-1 ring-rose-200">{copy.error}</p>;
  }
  return null;
}

export function StatCard({ label, value, tone = "default" }: { label: string; value: number; tone?: "default" | "warn" }) {
  return (
    <div
      className={`flex flex-col justify-between rounded-[20px] p-5 shadow-[0_1px_2px_rgb(94_22_49/0.05)] ring-1 ${
        tone === "warn" ? "bg-gradient-to-t from-peach/70 to-white ring-peach" : "bg-gradient-to-t from-rose-50/80 to-white ring-rose-100"
      }`}
    >
      <p className="text-[13px] text-muted">{label}</p>
      <p className="mt-3 text-[30px] font-semibold leading-none tracking-tight text-rose-900 tabular-nums">{value}</p>
    </div>
  );
}

type BadgeTone = "rose" | "mint" | "peach" | "gray";
const BADGE_TONES: Record<BadgeTone, string> = {
  rose: "bg-rose-50 text-rose-700",
  mint: "bg-mint text-mint-ink",
  peach: "bg-peach text-peach-ink",
  gray: "bg-surface text-subtle",
};

export function Badge({ tone, children }: { tone: BadgeTone; children: ReactNode }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[12px] font-medium ${BADGE_TONES[tone]}`}>{children}</span>;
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
  return <p className="rounded-3xl bg-white px-5 py-8 text-center text-[14.5px] text-subtle ring-1 ring-rose-100">{children}</p>;
}

export function LoadingBlock() {
  return <div className="h-64 animate-pulse rounded-3xl bg-white/70 ring-1 ring-rose-100" />;
}
