"use client";
import { useEffect, useMemo, useState } from "react";
import type { Locale } from "@/i18n/config";
import type { LiveCopy } from "@/i18n/app/live-copy";
import type { StudentLiveClass } from "@/lib/student/live";
import { LiveDetail } from "./live-detail";
import { LiveIcon, type LiveIconName } from "./live-icons";
import { liveStatus, shortWhen, useMounted, useSignups, type LiveStatus } from "./live-utils";
import styles from "./live.module.css";

type Tab = "upcoming" | "past" | "mine";
const TABS: readonly Tab[] = ["upcoming", "past", "mine"];
const TICK_MS = 30_000;

interface LiveBoardProps {
  classes: StudentLiveClass[];
  serverNow: number;
  lang: Locale;
  copy: LiveCopy;
}

// Tabs, class list and the selected class. "Now" starts at the server time so the first
// render matches, then follows the student's clock.
export function LiveBoard({ classes, serverNow, lang, copy }: LiveBoardProps) {
  const [now, setNow] = useState(serverNow);
  const mounted = useMounted();
  const { ids: signedIds, toggle } = useSignups();
  const [tab, setTab] = useState<Tab>("upcoming");
  const [pickedId, setPickedId] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = window.setInterval(tick, TICK_MS);
    return () => window.clearInterval(id);
  }, []);

  const groups = useMemo(() => {
    const live = classes.filter((c) => liveStatus(c, now) === "live");
    const upcoming = classes.filter((c) => liveStatus(c, now) === "upcoming");
    const past = classes.filter((c) => liveStatus(c, now) === "past").reverse();
    const current = [...live, ...upcoming];
    return { current, past, mine: current.filter((c) => signedIds.includes(c.id)), nextId: upcoming[0]?.id ?? null };
  }, [classes, now, signedIds]);

  const shown = tab === "upcoming" ? groups.current : tab === "past" ? groups.past : groups.mine;
  const selected = shown.find((c) => c.id === pickedId) ?? shown[0] ?? null;

  return (
    <div className={styles.grid}>
      <section className={styles.tile} aria-labelledby="live-tabs">
        <div id="live-tabs" role="tablist" aria-label={copy.tabsLabel} className={styles.tabs}>
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              id={`live-tab-${t}`}
              aria-selected={tab === t}
              aria-controls="live-panel"
              className={`${styles.tab} ${tab === t ? styles.tabActive : ""}`}
              onClick={() => setTab(t)}
            >
              {copy.tabs[t]}
            </button>
          ))}
        </div>
        <div id="live-panel" role="tabpanel" aria-labelledby={`live-tab-${tab}`}>
          {shown.length === 0 ? (
            <EmptyList tab={tab} copy={copy} />
          ) : (
            <ul className={styles.list}>
              {shown.map((c, i) => (
                <ClassRow
                  key={c.id}
                  cls={c}
                  index={i}
                  status={liveStatus(c, now)}
                  selected={selected?.id === c.id}
                  signed={signedIds.includes(c.id)}
                  onSelect={() => setPickedId(c.id)}
                  onToggleSignup={toggle}
                  now={now}
                  mounted={mounted}
                  lang={lang}
                  copy={copy}
                />
              ))}
            </ul>
          )}
        </div>
      </section>

      <div className={styles.side}>
        {selected ? (
          <LiveDetail
            key={selected.id}
            cls={selected}
            isNext={selected.id === groups.nextId}
            signed={signedIds.includes(selected.id)}
            onToggleSignup={toggle}
            now={now}
            mounted={mounted}
            lang={lang}
            copy={copy}
          />
        ) : (
          <section className={`${styles.tile} ${styles.delay1}`}>
            <EmptyState icon="video" title={copy.empty[tab]} text={copy.emptyDetail} />
          </section>
        )}
        <TipCard copy={copy} />
      </div>
    </div>
  );
}

interface ClassRowProps {
  cls: StudentLiveClass;
  index: number;
  status: LiveStatus;
  selected: boolean;
  signed: boolean;
  onSelect: () => void;
  onToggleSignup: (id: string) => void;
  now: number;
  mounted: boolean;
  lang: Locale;
  copy: LiveCopy;
}

const UPCOMING_TINTS = [styles.iconPink, styles.iconTeal] as const;

function ClassRow({ cls, index, status, selected, signed, onSelect, onToggleSignup, now, mounted, lang, copy }: ClassRowProps) {
  const icon: LiveIconName = status === "live" ? "broadcast" : status === "past" ? "history" : "video";
  const tint = status === "live" ? styles.iconLive : status === "past" ? styles.iconGrey : UPCOMING_TINTS[index % 2];
  const when = mounted ? shortWhen(cls.starts_at, now, lang, copy) : "";

  return (
    <li className={`${styles.rowWrap} ${selected ? styles.rowSelected : ""} ${status === "live" ? styles.rowLive : ""}`}>
      <button type="button" className={styles.row} onClick={onSelect} aria-current={selected ? "true" : undefined}>
        <span className={`${styles.rowIcon} ${tint}`}>
          <LiveIcon name={icon} size={21} />
        </span>
        <span className={styles.rowText}>
          <span dir="auto" className={`${styles.rowTitle} ${status === "live" ? styles.rowTitleLive : ""}`}>{cls.title}</span>
          <span className={styles.rowSub} suppressHydrationWarning>
            {when} · {cls.duration_min} {copy.minutes}
          </span>
        </span>
      </button>
      {status === "live" ? (
        <span className={`${styles.pill} ${styles.pillLive}`}>
          <span className={styles.dot} aria-hidden="true" />
          {copy.nowPill}
        </span>
      ) : status === "upcoming" ? (
        <button
          type="button"
          aria-pressed={signed}
          onClick={() => onToggleSignup(cls.id)}
          className={`${styles.pill} ${signed ? styles.pillSigned : styles.pillSign}`}
        >
          {signed ? <LiveIcon name="check" size={13} /> : null}
          {signed ? copy.signedUp : copy.signUp}
        </button>
      ) : (
        <span className={`${styles.pill} ${styles.pillPast}`}>{copy.ended}</span>
      )}
    </li>
  );
}

function EmptyList({ tab, copy }: { tab: Tab; copy: LiveCopy }) {
  const icon: LiveIconName = tab === "past" ? "history" : tab === "mine" ? "sparkle" : "calendar";
  return <EmptyState icon={icon} title={copy.empty[tab]} text={copy.emptyHint[tab]} />;
}

function EmptyState({ icon, title, text }: { icon: LiveIconName; title: string; text: string }) {
  return (
    <div className={styles.empty}>
      <span className={styles.emptyIcon}>
        <LiveIcon name={icon} size={26} />
      </span>
      <p className={styles.emptyTitle}>{title}</p>
      <p className={styles.emptyText}>{text}</p>
    </div>
  );
}

function TipCard({ copy }: { copy: LiveCopy }) {
  return (
    <aside className={`${styles.tile} ${styles.tip} ${styles.delay2}`}>
      <span className={styles.mascot} aria-hidden="true">
        <span className={`${styles.eye} ${styles.eyeStart}`} />
        <span className={`${styles.eye} ${styles.eyeEnd}`} />
      </span>
      <div>
        <p className={styles.tipLabel}>{copy.tipLabel}</p>
        <p className={styles.tipText}>{copy.tip}</p>
      </div>
    </aside>
  );
}
