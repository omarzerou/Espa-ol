import Link from "next/link";
import { Badge, GoLink, Tile, TileHeader } from "@/components/admin/ui";
import type { Locale } from "@/i18n/config";
import { ADMIN_COPY } from "@/i18n/app/admin-copy";
import type { MonthTotal } from "@/lib/admin/queries";
import type { LevelSummary } from "@/lib/content/admin-queries";
import { formatMoney, formatMonth, formatNumber } from "@/lib/format";
import s from "../admin.module.css";
import { fillText } from "./shared";

const BAR_MAX_PX = 150;
const EMPTY_BAR_PX = 4;
const PINK_GRADIENT = "linear-gradient(180deg,#F7A6C2,#D93A6F)";
const PINK_SOFT = "rgb(217 58 111 / 0.28)";

interface RevenueTileProps {
  lang: Locale;
  months: MonthTotal[];
  currency: string;
  mixedCurrency: boolean;
  range: 6 | 12;
}

/** Monthly income bars; the current month is the pink one. */
export function RevenueTile({ lang, months, currency, mixedCurrency, range }: RevenueTileProps) {
  const t = ADMIN_COPY[lang].dash;
  const max = Math.max(0, ...months.map((m) => m.total));
  const wide = months.length > 6;
  const option = (value: 6 | 12, label: string) => (
    <Link
      href={value === 6 ? `/${lang}/admin` : `/${lang}/admin?range=12`}
      scroll={false}
      aria-current={range === value ? "true" : undefined}
      className={`inline-flex h-[26px] items-center rounded-full px-3 text-[12px] ${
        range === value ? "bg-white font-semibold text-ink shadow-[0_1px_3px_rgb(0_0_0/0.08)]" : "text-muted hover:text-ink"
      }`}
    >
      {label}
    </Link>
  );

  return (
    <Tile delay={0.2} label={t.income} className="col-span-2 flex flex-col gap-4 p-[22px] lg:col-span-8">
      <TileHeader title={t.income}>
        <div className="flex gap-1 rounded-full bg-[rgb(20_20_40/0.05)] p-[3px]">
          {option(6, t.range6)}
          {option(12, t.range12)}
        </div>
      </TileHeader>
      {/* Bars always show; months without income keep a thin stub on the baseline. */}
      <div className="relative">
        {max === 0 ? (
          <p className="absolute inset-x-0 top-[45%] text-center text-[13px] text-subtle">{t.noPayments}</p>
        ) : null}
        <div className={`flex items-end ${wide ? "gap-1 sm:gap-2" : "gap-2.5"}`}>
          {months.map((m, i) => {
            const current = i === months.length - 1;
            const height = m.total > 0 ? Math.max(6, Math.round((m.total / max) * BAR_MAX_PX)) : EMPTY_BAR_PX;
            const date = new Date(m.month);
            return (
              <div key={m.month} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
                {/* Small screens: only the current month's amount fits; the others show on hover. */}
                <span className={`whitespace-nowrap text-[10px] font-semibold ${current ? "text-[#C72E63]" : `hidden text-[#8E8E93] ${wide ? "lg:block" : "sm:block"}`}`}>
                  {m.total > 0 ? formatMoney(m.total, currency, lang, true) : max > 0 ? "–" : " "}
                </span>
                <div className="flex w-full max-w-[34px] items-end" style={{ height: BAR_MAX_PX }}>
                  <div
                    className={`${s.bar} w-full rounded-[9px]`}
                    title={formatMoney(m.total, currency, lang)}
                    style={{ height, background: current ? PINK_GRADIENT : PINK_SOFT, animationDelay: `${0.3 + i * 0.05}s` }}
                  />
                </div>
                <span className={`text-[11px] font-medium ${current ? "text-ink" : "text-[#8E8E93]"}`}>
                  {formatMonth(date, lang, wide && date.getUTCMonth() === 0)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
      {mixedCurrency ? <p className="text-[11.5px] text-subtle">{fillText(t.mixedCurrency, { currency })}</p> : null}
    </Tile>
  );
}

/** Share of Pro among students with an active plan. */
export function PlansTile({ lang, pro, basic, noPlan }: { lang: Locale; pro: number; basic: number; noPlan: number }) {
  const t = ADMIN_COPY[lang].dash;
  const plans = ADMIN_COPY[lang].common.plans;
  const active = pro + basic;
  const pct = active ? Math.round((pro / active) * 100) : 0;
  const legend = [
    { label: plans.pro, value: pro, color: "#D93A6F" },
    { label: plans.basic, value: basic, color: "rgb(217 58 111 / 0.25)" },
    { label: t.noPlan, value: noPlan, color: "rgb(20 20 40 / 0.12)" },
  ];
  return (
    <Tile delay={0.24} label={t.plans} className="col-span-2 flex flex-col gap-4 p-[22px] lg:col-span-4">
      <TileHeader title={t.plans} />
      <div className="flex items-center justify-center py-1">
        <div className="relative h-[150px] w-[150px]">
          <svg width="150" height="150" viewBox="0 0 42 42" aria-hidden="true" className="-rotate-90">
            <circle cx="21" cy="21" r="15.9" fill="none" stroke="rgb(217 58 111 / 0.18)" strokeWidth="6" />
            {pct > 0 ? (
              <circle cx="21" cy="21" r="15.9" fill="none" stroke="#D93A6F" strokeWidth="6" strokeLinecap="round" strokeDasharray={`${pct} ${100 - pct}`} pathLength={100} />
            ) : null}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center leading-tight">
            <span className="text-[28px] font-bold tracking-[-0.03em] text-ink tabular-nums">{active ? `${pct}%` : "—"}</span>
            <span className="text-[11.5px] text-muted">{active ? t.proShare : t.noActive}</span>
          </div>
        </div>
      </div>
      <ul className="flex flex-col gap-2">
        {legend.map((row) => (
          <li key={row.label} className="flex items-center gap-2 text-[13px]">
            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-[3px]" style={{ background: row.color }} />
            <span className="flex-1 text-ink">{row.label}</span>
            <b className="tabular-nums">{formatNumber(row.value, lang)}</b>
          </li>
        ))}
      </ul>
    </Tile>
  );
}

/** Published lessons per level, with a link to the content manager. */
export function ContentTile({ lang, levels }: { lang: Locale; levels: LevelSummary[] }) {
  const t = ADMIN_COPY[lang].dash;
  return (
    <Tile delay={0.36} label={t.content} className="col-span-2 flex flex-col gap-3 p-[22px] lg:col-span-6">
      <TileHeader title={t.content}>
        <GoLink href={`/${lang}/admin/content`} lang={lang}>{t.manage}</GoLink>
      </TileHeader>
      {levels.length === 0 ? <p className="py-4 text-[13.5px] text-subtle">{t.noContent}</p> : null}
      {levels.map((level) => {
        const pct = level.lessons ? Math.round((level.published / level.lessons) * 100) : 0;
        return (
          <Link key={level.code} href={`/${lang}/admin/content/${level.code}`} className="flex items-center gap-3 rounded-xl py-0.5 hover:bg-white/50">
            <span className="w-[38px] shrink-0"><Badge tone="rose">{level.code}</Badge></span>
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[rgb(20_20_40/0.07)]">
              <span className={`${s.seg} block h-full rounded-full`} style={{ width: `${pct}%`, background: "linear-gradient(90deg,#F7A6C2,#D93A6F)" }} />
            </span>
            <span className="w-[120px] shrink-0 text-end text-[12px] text-muted">
              {fillText(t.publishedOf, { p: formatNumber(level.published, lang), t: formatNumber(level.lessons, lang) })}
            </span>
          </Link>
        );
      })}
    </Tile>
  );
}
