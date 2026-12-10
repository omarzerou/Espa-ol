import { plural } from "@/i18n/plural";
import Link from "next/link";
import { Badge, FormContext, Tile, TileHeader } from "@/components/admin/ui";
import { WhatsappLink } from "@/components/ui/whatsapp-link";
import type { Locale } from "@/i18n/config";
import { ADMIN_COPY } from "@/i18n/app/admin-copy";
import { renewPlan } from "@/lib/admin/actions";
import type { LiveClassRow, Person } from "@/lib/admin/queries";
import { formatDate, formatDateTime } from "@/lib/format";
import { fillText, Glyph, type GlyphName } from "./shared";

export type FollowUpGroup = "expiring" | "expired" | "pending";

const GROUP_LOOK: Record<FollowUpGroup, { icon: GlyphName; fg: string; bg: string }> = {
  expiring: { icon: "clock", fg: "#B7791F", bg: "#FFF1D6" },
  expired: { icon: "alert", fg: "#D70015", bg: "rgb(255 59 48 / 0.12)" },
  pending: { icon: "user", fg: "#5E5CE6", bg: "rgb(94 92 230 / 0.12)" },
};
const LINK_LOOK = { fg: "#C72E63", bg: "rgb(217 58 111 / 0.14)" };

interface AlertsTileProps {
  lang: Locale;
  groups: Record<FollowUpGroup, Person[]>;
  classesWithoutLink: LiveClassRow[];
}

function IconSquare({ icon, fg, bg }: { icon: GlyphName; fg: string; bg: string }) {
  return (
    <span className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[11px]" style={{ background: bg, color: fg }}>
      <Glyph name={icon} size={18} />
    </span>
  );
}

const ROW = "flex flex-wrap items-center gap-3 rounded-[14px] bg-white/75 px-3 py-2.5";

/**
 * Students to follow up (plan ending, ended in the last 60 days, never activated), each
 * with the prewritten WhatsApp message and a one-month renewal, plus classes of the next
 * 7 days that still have no meeting link.
 */
export function AlertsTile({ lang, groups, classesWithoutLink }: AlertsTileProps) {
  const copy = ADMIN_COPY[lang];
  const t = copy.overview;
  const d = copy.dash;
  const total = groups.expiring.length + groups.expired.length + groups.pending.length + classesWithoutLink.length;
  const templates: Record<FollowUpGroup, string> = { expiring: t.msgExpiring, expired: t.msgExpired, pending: t.msgPending };

  return (
    <Tile id="avisos" delay={0.4} label={d.alerts} className="col-span-2 flex scroll-mt-24 flex-col gap-2.5 p-[22px] lg:col-span-6">
      <TileHeader title={d.alerts}>
        {total > 0 ? <Badge tone="red">{plural(lang, total, d.alertsCount)}</Badge> : null}
      </TileHeader>
      {total === 0 ? <p className="py-4 text-[13.5px] text-subtle">{d.noAlerts}</p> : null}

      {classesWithoutLink.map((c) => (
        <Link key={c.id} href={`/${lang}/admin/live`} className={`${ROW} hover:bg-white`}>
          <IconSquare icon="link" {...LINK_LOOK} />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-[13px] font-semibold text-ink">{d.noLink}</span>
            <span className="truncate text-[11.5px] text-muted">{fillText(d.noLinkDetail, { title: c.title, date: formatDateTime(c.starts_at, lang) })}</span>
          </span>
          <Glyph name="chevron" size={18} className="text-[#8E8E93] rtl:-scale-x-100" />
        </Link>
      ))}

      {(["expiring", "expired", "pending"] as const).map((group) =>
        groups[group].map((p) => {
          const date = formatDate(p.access.expiresAt, lang);
          const name = p.full_name || p.email;
          const parts = group === "pending" ? [t.groups.pending] : [t.groups[group], `${group === "expiring" ? t.endsOn : t.endedOn} ${date}`];
          if (!p.phone) parts.push(t.noPhone);
          return (
            <div key={`${group}-${p.id}`} className={ROW}>
              <IconSquare {...GROUP_LOOK[group]} />
              <Link href={`/${lang}/admin/users/${p.id}`} className="flex min-w-0 flex-1 flex-col hover:underline">
                <span className="truncate text-[13px] font-semibold text-ink">{name}</span>
                <span className="truncate text-[11.5px] text-muted">{parts.join(" · ")}</span>
              </Link>
              <span className="flex items-center gap-2">
                <WhatsappLink phone={p.phone} label={copy.users.writeWhatsapp} message={fillText(templates[group], { name: p.full_name || "", date })} />
                {group !== "pending" ? (
                  <form action={renewPlan}>
                    <FormContext lang={lang} back={`/${lang}/admin`} />
                    <input type="hidden" name="userId" value={p.id} />
                    <button type="submit" className="inline-flex h-8 items-center rounded-full bg-ink px-3 text-[12px] font-semibold text-white transition-transform hover:scale-105 active:scale-95">
                      {t.renew}
                    </button>
                  </form>
                ) : null}
              </span>
            </div>
          );
        }),
      )}
    </Tile>
  );
}
