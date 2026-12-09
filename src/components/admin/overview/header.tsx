import type { ReactNode } from "react";
import { Badge, PageHeader, Tile } from "@/components/admin/ui";
import type { Locale } from "@/i18n/config";
import { ADMIN_COPY } from "@/i18n/app/admin-copy";
import s from "../admin.module.css";
import { Glyph, type GlyphName } from "./shared";

// Top of the overview: title, pills, search and the bell that jumps to the alerts.

export function OverviewHeader({ lang, alertCount }: { lang: Locale; alertCount: number }) {
  const t = ADMIN_COPY[lang].dash;
  return (
    <PageHeader
      title={t.title}
      subtitle={t.subtitle}
      pills={
        <>
          <Badge tone="ink">{t.pillAdmin}</Badge>
          <Badge tone="rose">{t.pillScope}</Badge>
        </>
      }
    >
      <div className={`${s.glass} flex h-12 w-full items-center gap-2.5 rounded-full pe-2 ps-4 sm:w-auto sm:min-w-[320px]`}>
        {/* Plain GET form: works without JavaScript and lands on the filtered user list. */}
        <form action={`/${lang}/admin/users`} method="get" role="search" className="flex min-w-0 flex-1 items-center gap-2.5">
          <Glyph name="search" className="text-[#8E8E93]" />
          <input
            type="search"
            name="q"
            placeholder={t.searchPlaceholder}
            aria-label={ADMIN_COPY[lang].common.search}
            className="h-10 min-w-0 flex-1 bg-transparent text-[14px] text-ink outline-none placeholder:text-[#8E8E93]"
          />
        </form>
        <a
          href="#avisos"
          title={t.alertsButton}
          className="relative flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-[rgb(217_58_111/0.14)] text-[#C72E63] transition-transform hover:scale-105"
        >
          <Glyph name="bell" size={18} />
          <span className="sr-only">{t.alertsButton}{alertCount ? ` (${alertCount})` : ""}</span>
          {alertCount > 0 ? (
            <span aria-hidden="true" className="absolute end-[7px] top-[6px] h-[9px] w-[9px] rounded-full border-2 border-white bg-[#FF3B30]" />
          ) : null}
        </a>
      </div>
    </PageHeader>
  );
}

interface KpiTileProps {
  icon: GlyphName;
  /** Icon colour and its soft background. */
  tone: { fg: string; bg: string };
  value: string;
  label: string;
  badge?: ReactNode;
  delay: number;
}

export function KpiTile({ icon, tone, value, label, badge, delay }: KpiTileProps) {
  return (
    <Tile delay={delay} className="col-span-1 flex flex-col gap-3 p-[18px] lg:col-span-3">
      <div className="flex items-center justify-between gap-2">
        <span className="flex h-[38px] w-[38px] items-center justify-center rounded-xl" style={{ background: tone.bg, color: tone.fg }}>
          <Glyph name={icon} size={21} />
        </span>
        {badge}
      </div>
      <div className="flex min-w-0 flex-col leading-tight">
        <span className="break-words text-[22px] font-bold leading-[1.1] tracking-[-0.03em] text-ink tabular-nums sm:text-[26px] xl:text-[30px]">{value}</span>
        <span className="text-[12px] text-muted">{label}</span>
      </div>
    </Tile>
  );
}

export const KPI_TONES = {
  rose: { fg: "#C72E63", bg: "rgb(217 58 111 / 0.14)" },
  amber: { fg: "#B7791F", bg: "#FFF1D6" },
  green: { fg: "#1E8A4C", bg: "rgb(52 199 89 / 0.14)" },
  violet: { fg: "#5E5CE6", bg: "rgb(94 92 230 / 0.12)" },
} as const;
