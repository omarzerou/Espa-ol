"use client";
import { useEffect, useState } from "react";

interface CountdownProps {
  startsAt: string;
  labels: { in: string; now: string; days: string; hours: string; minutes: string };
}

/** "Starts in 2d 3h 15min", refreshed every 30 seconds in the student's own clock. */
export function Countdown({ startsAt, labels }: CountdownProps) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);
  if (now === null) return <span className="opacity-0">…</span>;

  const ms = Date.parse(startsAt) - now;
  if (ms <= 0) return <span>{labels.now}</span>;
  const total = Math.floor(ms / 60_000);
  const d = Math.floor(total / 1440);
  const h = Math.floor((total % 1440) / 60);
  const m = total % 60;
  const parts = [d ? `${d}${labels.days}` : "", d || h ? `${h}${labels.hours}` : "", `${m}${labels.minutes}`].filter(Boolean);
  return (
    <span>
      {labels.in} <span className="tabular-nums" dir="ltr">{parts.join(" ")}</span>
    </span>
  );
}
