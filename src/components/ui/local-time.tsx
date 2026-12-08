"use client";
import { useSyncExternalStore } from "react";

interface LocalTimeProps {
  iso: string;
  lang: "ar" | "es";
}

const FORMAT: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" };
const INTL_LOCALE = { ar: "ar-MA-u-nu-latn", es: "es-ES" } as const;
const noop = () => () => {};

// Date and time in the viewer's own time zone (the server does not know it).
export function LocalTime({ iso, lang }: LocalTimeProps) {
  const text = useSyncExternalStore(
    noop,
    () => new Intl.DateTimeFormat(INTL_LOCALE[lang], FORMAT).format(new Date(iso)),
    () => "",
  );
  return <time dateTime={iso} suppressHydrationWarning>{text}</time>;
}
