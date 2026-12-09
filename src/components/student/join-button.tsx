"use client";
import { useEffect, useState } from "react";
import { BUTTON_SMALL } from "@/components/ui/styles";
import { isAllowedMeetingUrl } from "@/config/live";

interface JoinButtonProps {
  startsAt: string;
  durationMin: number;
  url: string | null;
  label: string;
  closedHint: string;
  noLinkLabel: string;
  /** Style of the open link; defaults to the small rose button. */
  className?: string;
}

const OPENS_BEFORE_MS = 10 * 60_000;
const CHECK_EVERY_MS = 30_000;

// The Meet (later Jitsi) link opens 10 minutes before the class and closes when it ends.
export function JoinButton({ startsAt, durationMin, url, label, closedHint, noLinkLabel, className = BUTTON_SMALL }: JoinButtonProps) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = setInterval(tick, CHECK_EVERY_MS);
    return () => clearInterval(id);
  }, []);

  // Only links to the allowed meeting hosts are ever shown (the database enforces it too).
  if (!url || !isAllowedMeetingUrl(url)) return <span className="text-[13px] text-subtle">{noLinkLabel}</span>;
  const start = Date.parse(startsAt);
  const open = now !== null && now >= start - OPENS_BEFORE_MS && now <= start + durationMin * 60_000;
  if (!open) return <span className="text-[13px] text-subtle">{closedHint}</span>;

  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className={className}>
      {label}
    </a>
  );
}
