"use client";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import styles from "./teacher.module.css";

type Lang = "ar" | "es";
const INTL_LOCALE = { ar: "ar-MA-u-nu-latn", es: "es-ES" } as const;
const noop = () => () => {};
const MORNING_ENDS = 12;
const AFTERNOON_ENDS = 20;

function subscribeEvery(ms: number) {
  return (onChange: () => void) => {
    const id = window.setInterval(onChange, ms);
    return () => window.clearInterval(id);
  };
}
const everyHalfMinute = subscribeEvery(30_000);

// ---------- Greeting (viewer's own clock) ----------

interface GreetingProps {
  name: string;
  forms: { morning: string; afternoon: string; evening: string };
  /** Hour in the school's time zone, used until the browser knows its own. */
  serverHour: number;
}

function partOfDay(hour: number): keyof GreetingProps["forms"] {
  if (hour < MORNING_ENDS && hour >= 5) return "morning";
  if (hour < AFTERNOON_ENDS && hour >= MORNING_ENDS) return "afternoon";
  return "evening";
}

export function Greeting({ name, forms, serverHour }: GreetingProps) {
  const hour = useSyncExternalStore(everyHalfMinute, () => new Date().getHours(), () => serverHour);
  return <>{forms[partOfDay(hour)].replace("{name}", name)}</>;
}

// ---------- Countdown to the next class ----------

interface StartsInProps {
  lang: Lang;
  iso: string;
  durationMin: number;
  liveNow: string;
}

/** "in 12 minutes", "tomorrow"..., or "live now" while the class is running. */
export function StartsIn({ lang, iso, durationMin, liveNow }: StartsInProps) {
  const text = useSyncExternalStore(
    everyHalfMinute,
    () => {
      const start = Date.parse(iso);
      const now = Date.now();
      if (now >= start) return now < start + durationMin * 60_000 ? liveNow : "";
      const rtf = new Intl.RelativeTimeFormat(INTL_LOCALE[lang], { numeric: "auto" });
      const minutes = Math.round((start - now) / 60_000);
      if (minutes < 60) return rtf.format(Math.max(minutes, 1), "minute");
      if (minutes < 24 * 60) return rtf.format(Math.round(minutes / 60), "hour");
      return rtf.format(Math.round(minutes / (24 * 60)), "day");
    },
    () => "",
  );
  return text ? <span suppressHydrationWarning>· {text}</span> : null;
}

/** Hour and minute in the viewer's time zone. */
export function LocalClock({ iso, lang }: { iso: string; lang: Lang }) {
  const text = useSyncExternalStore(
    noop,
    () => new Intl.DateTimeFormat(INTL_LOCALE[lang], { hour: "2-digit", minute: "2-digit" }).format(new Date(iso)),
    () => "",
  );
  return <time dateTime={iso} suppressHydrationWarning>{text}</time>;
}

// ---------- Copy the class link ----------

interface CopyLinkProps {
  url: string;
  label: string;
  copied: string;
  failed: string;
}

const FEEDBACK_MS = 2200;

export function CopyLinkButton({ url, label, copied, failed }: CopyLinkProps) {
  const [state, setState] = useState<"idle" | "ok" | "error">("idle");
  useEffect(() => {
    if (state === "idle") return;
    const id = window.setTimeout(() => setState("idle"), FEEDBACK_MS);
    return () => window.clearTimeout(id);
  }, [state]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setState("ok");
    } catch {
      setState("error");
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      className={`${styles.btn} inline-flex h-12 items-center gap-2 rounded-full bg-white/15 px-[18px] text-[14px] font-semibold text-white hover:bg-white/25`}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {state === "ok" ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <path d="M9 9h10v12H9zM5 15V3h10" />}
      </svg>
      <span aria-live="polite">{state === "ok" ? copied : state === "error" ? failed : label}</span>
    </button>
  );
}

// ---------- Search (students and classes) ----------

export interface SearchEntry {
  label: string;
  sub: string;
  href: string;
  kind: string;
}

interface SearchProps {
  entries: readonly SearchEntry[];
  placeholder: string;
  label: string;
  empty: string;
}

const MAX_RESULTS = 6;
const fold = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export function TeacherSearch({ entries, placeholder, label, empty }: SearchProps) {
  const router = useRouter();
  const listId = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const q = fold(query.trim());
  const results = q ? entries.filter((e) => fold(`${e.label} ${e.sub}`).includes(q)).slice(0, MAX_RESULTS) : [];
  const show = open && q.length > 0;

  const go = (entry: SearchEntry | undefined) => {
    if (!entry) return;
    setOpen(false);
    router.push(entry.href);
  };

  return (
    <div className="relative min-w-0 flex-1" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" className="pointer-events-none absolute start-0 top-1/2 -translate-y-1/2 text-[#8e8e93]">
        <path fill="currentColor" d="M9.5 16q-2.725 0-4.612-1.888T3 9.5t1.888-4.612T9.5 3t4.613 1.888T16 9.5q0 1.1-.35 2.075T14.7 13.3l5.6 5.6q.275.275.275.7t-.275.7t-.7.275t-.7-.275l-5.6-5.6q-.75.6-1.725.95T9.5 16m0-2q1.875 0 3.188-1.312T14 9.5t-1.312-3.187T9.5 5T6.313 6.313T5 9.5t1.313 3.188T9.5 14" />
      </svg>
      <input
        type="search"
        role="combobox"
        aria-label={label}
        aria-expanded={show}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={show && results[active] ? `${listId}-${active}` : undefined}
        value={query}
        placeholder={placeholder}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((i) => Math.min(i + 1, Math.max(results.length - 1, 0)));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((i) => Math.max(i - 1, 0));
          } else if (e.key === "Enter") {
            e.preventDefault();
            go(results[active]);
          } else if (e.key === "Escape") {
            setOpen(false);
          }
        }}
        className="h-12 w-full bg-transparent ps-8 text-[14px] text-[#1d1d1f] outline-none placeholder:text-[#8e8e93] [&::-webkit-search-cancel-button]:hidden"
      />
      {show ? (
        <ul id={listId} role="listbox" className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-2xl bg-white py-1.5 shadow-[0_18px_40px_-16px_rgb(120_40_80/0.35)] ring-1 ring-black/[0.06]">
          {results.length === 0 ? (
            <li className="px-4 py-2.5 text-[13.5px] text-[#6e6e73]">{empty}</li>
          ) : (
            results.map((entry, i) => (
              <li key={entry.href + entry.label} id={`${listId}-${i}`} role="option" aria-selected={i === active}>
                <Link
                  href={entry.href}
                  tabIndex={-1}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => setOpen(false)}
                  className={`flex items-center justify-between gap-3 px-4 py-2.5 ${i === active ? "bg-rose-50" : ""}`}
                >
                  <span className="min-w-0">
                    <span className="block truncate text-[14px] font-semibold text-[#1d1d1f]">{entry.label}</span>
                    <span className="block truncate text-[12px] text-[#6e6e73]">{entry.sub}</span>
                  </span>
                  <span className="shrink-0 rounded-full bg-[rgb(217_58_111/0.14)] px-2 py-0.5 text-[11px] font-semibold text-[#c72e63]">{entry.kind}</span>
                </Link>
              </li>
            ))
          )}
        </ul>
      ) : null}
    </div>
  );
}

// ---------- Alerts bell ----------

export interface Alert {
  text: string;
  href: string;
}

interface BellProps {
  alerts: readonly Alert[];
  label: string;
  empty: string;
}

export function AlertsBell({ alerts, label, empty }: BellProps) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const close = (event: Event) => {
      const el = ref.current;
      if (!el?.open) return;
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !el.contains(event.target as Node)) el.open = false;
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, []);

  return (
    <details ref={ref} className="relative shrink-0">
      <summary
        aria-label={`${label} (${alerts.length})`}
        className="relative flex size-[34px] cursor-pointer list-none items-center justify-center rounded-full bg-[rgb(217_58_111/0.14)] transition-transform hover:scale-105 [&::-webkit-details-marker]:hidden"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="text-[#c72e63]">
          <path fill="currentColor" d="M5 19q-.425 0-.712-.288T4 18t.288-.712T5 17h1v-7q0-2.075 1.25-3.687T10.5 4.2v-.7q0-.625.438-1.062T12 2t1.063.438T13.5 3.5v.7q2 .5 3.25 2.113T18 10v7h1q.425 0 .713.288T20 18t-.288.713T19 19zm7 3q-.825 0-1.412-.587T10 20h4q0 .825-.587 1.413T12 22" />
        </svg>
        {alerts.length > 0 ? <span className="absolute end-[7px] top-[6px] size-[7px] rounded-full border-2 border-white bg-[#ff3b30] box-content" /> : null}
      </summary>
      <div className="absolute end-0 top-full z-50 mt-2 w-72 overflow-hidden rounded-2xl bg-white shadow-[0_18px_40px_-16px_rgb(120_40_80/0.35)] ring-1 ring-black/[0.06]">
        <p className="border-b border-black/[0.06] px-4 py-2.5 text-[13px] font-semibold">{label}</p>
        {alerts.length === 0 ? (
          <p className="px-4 py-3 text-[13px] text-[#6e6e73]">{empty}</p>
        ) : (
          <ul className="py-1">
            {alerts.map((a) => (
              <li key={a.text}>
                <Link href={a.href} onClick={() => ref.current?.removeAttribute("open")} className="block px-4 py-2.5 text-[13.5px] text-[#3a3a3c] hover:bg-rose-50">
                  {a.text}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </details>
  );
}
