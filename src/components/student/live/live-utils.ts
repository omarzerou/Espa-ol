import { useCallback, useSyncExternalStore } from "react";
import { isAllowedMeetingUrl } from "@/config/live";
import type { Locale } from "@/i18n/config";

// Time rules and helpers of the student "Directos" page. All times are shown in the
// student's own time zone, so they are only formatted in the browser.

export type LiveStatus = "live" | "upcoming" | "past";

export interface LiveTiming {
  starts_at: string;
  duration_min: number;
}

/** The meeting link opens 10 minutes before the class and closes when it ends. */
export const OPENS_BEFORE_MS = 10 * 60_000;
const MINUTE_MS = 60_000;
const DAY_MS = 86_400_000;

const INTL_LOCALE: Record<Locale, string> = { ar: "ar-MA-u-nu-latn", es: "es-ES" };

export function startMs(c: LiveTiming): number {
  return Date.parse(c.starts_at);
}

export function endMs(c: LiveTiming): number {
  return startMs(c) + c.duration_min * MINUTE_MS;
}

export function liveStatus(c: LiveTiming, now: number): LiveStatus {
  if (now < startMs(c)) return "upcoming";
  return now <= endMs(c) ? "live" : "past";
}

/** True while the student may enter: a valid link and inside the opening window. */
export function canJoin(c: LiveTiming & { meet_url: string | null }, now: number): boolean {
  if (!c.meet_url || !isAllowedMeetingUrl(c.meet_url)) return false;
  return now >= startMs(c) - OPENS_BEFORE_MS && now <= endMs(c);
}

export interface Remaining {
  days: number;
  hours: number;
  minutes: number;
}

export function remaining(c: LiveTiming, now: number): Remaining {
  const total = Math.max(0, Math.ceil((startMs(c) - now) / MINUTE_MS));
  return { days: Math.floor(total / 1440), hours: Math.floor((total % 1440) / 60), minutes: total % 60 };
}

function localDay(ms: number): number {
  const d = new Date(ms);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

export function formatTime(iso: string, lang: Locale): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[lang], { hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
}

/** "hoy 17:57", "mañana 18:00", "jue 18:00" for coming days, "9 dic" for past ones. */
export function shortWhen(iso: string, now: number, lang: Locale, words: { today: string; tomorrow: string }): string {
  const ms = Date.parse(iso);
  const days = Math.round((localDay(ms) - localDay(now)) / DAY_MS);
  const time = formatTime(iso, lang);
  if (days === 0) return `${words.today} ${time}`;
  if (days === 1) return `${words.tomorrow} ${time}`;
  if (days > 1 && days < 7) {
    return `${new Intl.DateTimeFormat(INTL_LOCALE[lang], { weekday: "short" }).format(new Date(ms))} ${time}`;
  }
  return new Intl.DateTimeFormat(INTL_LOCALE[lang], { day: "numeric", month: "short" }).format(new Date(ms));
}

/** "jueves 18:00" (or "jueves 10 dic 18:00" when it is more than a week away). */
export function longWhen(iso: string, now: number, lang: Locale): string {
  const ms = Date.parse(iso);
  const far = Math.abs(ms - now) > 6 * DAY_MS;
  const options: Intl.DateTimeFormatOptions = far
    ? { weekday: "long", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }
    : { weekday: "long", hour: "2-digit", minute: "2-digit" };
  return new Intl.DateTimeFormat(INTL_LOCALE[lang], options).format(new Date(ms));
}

export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}

// ---- Calendar file ----

function icsDate(ms: number): string {
  return new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function icsText(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/[,;]/g, (m) => `\\${m}`);
}

export interface CalendarEvent extends LiveTiming {
  id: string;
  title: string;
  description: string;
  url: string | null;
}

export function buildIcs(event: CalendarEvent, now: number): string {
  const url = event.url && isAllowedMeetingUrl(event.url) ? event.url : null;
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Espanol con Sara//Directos//ES",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${event.id}@espanolconsara`,
    `DTSTAMP:${icsDate(now)}`,
    `DTSTART:${icsDate(startMs(event))}`,
    `DTEND:${icsDate(endMs(event))}`,
    `SUMMARY:${icsText(event.title)}`,
    `DESCRIPTION:${icsText(url ? `${event.description}\n${url}` : event.description)}`,
    ...(url ? [`URL:${url}`, `LOCATION:${icsText(url)}`] : []),
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${icsText(event.title)}`,
    "TRIGGER:-PT10M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return `${lines.join("\r\n")}\r\n`;
}

/** Downloads the class as an .ics file: phones and computers open it in their calendar. */
export function downloadIcs(event: CalendarEvent, now: number): void {
  const blob = new Blob([buildIcs(event, now)], { type: "text/calendar;charset=utf-8" });
  const href = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = href;
  link.download = `clase-${event.starts_at.slice(0, 10)}.ics`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(href), 1_000);
}

// ---- "Apuntarme": classes the student marked, kept in this browser ----

const SIGNUPS_KEY = "esara:live-signups";
const SIGNUPS_EVENT = "esara:live-signups";
const EMPTY: readonly string[] = [];
let cachedRaw: string | null = null;
let cachedIds: readonly string[] = EMPTY;

function readSignups(): readonly string[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(SIGNUPS_KEY);
  } catch {
    return EMPTY;
  }
  if (raw === cachedRaw) return cachedIds;
  cachedRaw = raw;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    cachedIds = Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : EMPTY;
  } catch {
    cachedIds = EMPTY;
  }
  return cachedIds;
}

function subscribeSignups(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener(SIGNUPS_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(SIGNUPS_EVENT, onChange);
  };
}

export function useSignups(): { ids: readonly string[]; toggle: (id: string) => void } {
  const ids = useSyncExternalStore(subscribeSignups, readSignups, () => EMPTY);
  const toggle = useCallback((id: string) => {
    const current = readSignups();
    const next = current.includes(id) ? current.filter((v) => v !== id) : [...current, id];
    try {
      window.localStorage.setItem(SIGNUPS_KEY, JSON.stringify(next));
    } catch (error) {
      console.error("saving live class sign-up failed:", error);
      return;
    }
    window.dispatchEvent(new Event(SIGNUPS_EVENT));
  }, []);
  return { ids, toggle };
}

const noopSubscribe = () => () => {};

/** False on the server and during hydration, true afterwards (times need the browser clock). */
export function useMounted(): boolean {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}
