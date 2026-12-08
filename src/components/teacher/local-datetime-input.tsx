"use client";
import { useEffect, useRef } from "react";

interface LocalDateTimeInputProps {
  name: string;
  /** UTC instant to show in the viewer's own time zone (editing a class). */
  iso?: string;
  className?: string;
}

function toLocalInput(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// datetime-local field prefilled in the browser, because the server does not know the time zone.
export function LocalDateTimeInput({ name, iso, className }: LocalDateTimeInputProps) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current && iso) ref.current.value = toLocalInput(iso);
  }, [iso]);
  return <input ref={ref} type="datetime-local" name={name} required className={className} />;
}
