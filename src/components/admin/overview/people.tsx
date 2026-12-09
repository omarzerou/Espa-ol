import Link from "next/link";
import { Badge, type BadgeTone, GoLink, Tile, TileHeader } from "@/components/admin/ui";
import type { Locale } from "@/i18n/config";
import { ADMIN_COPY } from "@/i18n/app/admin-copy";
import type { Person } from "@/lib/admin/queries";
import { formatDayMonth, formatNumber } from "@/lib/format";
import s from "../admin.module.css";
import { Avatar, fillText, Glyph } from "./shared";

type PersonState = "active" | "expiring" | "expired" | "none" | "blocked";

const STATE_TONE: Record<PersonState, BadgeTone> = {
  active: "mint",
  expiring: "peach",
  expired: "red",
  none: "gray",
  blocked: "red",
};

/** Account state shown in the overview: blocked first, then the student's plan. */
export function personState(person: Person): PersonState {
  if (person.blocked) return "blocked";
  if (person.role !== "student") return "active";
  if (person.access.status === "active") return person.access.expiringSoon ? "expiring" : "active";
  return person.access.status === "expired" ? "expired" : "none";
}

/** The five newest accounts. */
export function LatestUsersTile({ lang, people }: { lang: Locale; people: Person[] }) {
  const copy = ADMIN_COPY[lang];
  const t = copy.dash;
  return (
    <Tile delay={0.28} label={t.latest} className="col-span-2 flex flex-col gap-1.5 p-[22px] lg:col-span-7">
      <TileHeader title={t.latest}>
        <GoLink href={`/${lang}/admin/users`} lang={lang}>{t.seeAll}</GoLink>
      </TileHeader>
      <div className="flex gap-3 pb-1 pt-2.5 text-[11px] font-semibold text-[#8E8E93]" aria-hidden="true">
        <span className="flex-[1.3]">{t.colUser}</span>
        <span className="w-16">{t.colPlan}</span>
        <span className="hidden flex-1 sm:block">{t.colLevel}</span>
        <span className="hidden w-14 sm:block">{t.colJoined}</span>
        <span className="w-24 text-end">{t.colStatus}</span>
      </div>
      <ul>
        {people.map((p, i) => {
          const state = personState(p);
          const name = p.full_name || p.email;
          const isStudent = p.role === "student";
          return (
            <li key={p.id} className={i < people.length - 1 ? "border-b border-[rgb(20_20_40/0.06)]" : ""}>
              <Link href={`/${lang}/admin/users/${p.id}`} className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-2.5 hover:bg-white/50">
                <span className="flex min-w-0 flex-[1.3] items-center gap-2.5">
                  <Avatar id={p.id} name={name} />
                  <span className="truncate text-[14px] font-semibold text-ink">{name}</span>
                </span>
                <span className="w-16">
                  {isStudent ? (
                    p.access.plan && p.access.status === "active" ? (
                      <Badge tone={p.access.plan === "pro" ? "ink" : "gray"}>{copy.common.plans[p.access.plan]}</Badge>
                    ) : (
                      <span className="text-[12px] text-muted">—</span>
                    )
                  ) : (
                    <Badge tone="violet">{copy.common.roles[p.role]}</Badge>
                  )}
                </span>
                <span className="hidden flex-1 text-[12px] text-muted sm:block">{isStudent ? p.level : "—"}</span>
                <span className="hidden w-14 text-[12px] text-muted sm:block">{formatDayMonth(p.created_at, lang)}</span>
                <span className="flex w-24 justify-end"><Badge tone={STATE_TONE[state]}>{t.states[state]}</Badge></span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Tile>
  );
}

export interface TeacherSummary {
  person: Person;
  students: number;
  /** "A1 – B1" range of the levels of her students, or "". */
  levels: string;
  liveNow: boolean;
}

/** Teachers with how many students they have and whether they are live now. */
export function TeachersTile({ lang, teachers }: { lang: Locale; teachers: TeacherSummary[] }) {
  const t = ADMIN_COPY[lang].dash;
  return (
    <Tile delay={0.32} label={t.teachers} className="col-span-2 flex flex-col gap-1.5 p-[22px] lg:col-span-5">
      <TileHeader title={t.teachers}>
        <Link
          href={`/${lang}/admin/users/new?role=teacher`}
          className={`${s.btn} inline-flex h-[30px] items-center gap-1 rounded-full bg-ink px-3 text-[12px] font-semibold text-white`}
        >
          <Glyph name="plus" size={16} /> {t.add}
        </Link>
      </TileHeader>
      {teachers.length === 0 ? <p className="py-4 text-[13.5px] text-subtle">{t.noTeachers}</p> : null}
      <ul>
        {teachers.map(({ person, students, levels, liveNow }, i) => {
          const name = person.full_name || person.email;
          const count = fillText(t.studentsCount, { n: formatNumber(students, lang) });
          return (
            <li key={person.id} className={i < teachers.length - 1 ? "border-b border-[rgb(20_20_40/0.06)]" : ""}>
              <Link href={`/${lang}/admin/users/${person.id}`} className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-2.5 hover:bg-white/50">
                <span className="relative">
                  <Avatar id={person.id} name={name} size={36} />
                  <span
                    aria-hidden="true"
                    className={`absolute -bottom-px -end-px h-[11px] w-[11px] rounded-full border-2 border-white ${person.blocked ? "bg-[#C7C7CC]" : "bg-[#34C759]"}`}
                  />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-[14px] font-semibold text-ink">{name}</span>
                  <span className="truncate text-[11.5px] text-muted">
                    {levels ? <><bdi dir="ltr">{levels}</bdi> · </> : null}
                    {count}
                  </span>
                </span>
                {liveNow ? <Badge tone="red">● {t.liveNow}</Badge> : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </Tile>
  );
}
