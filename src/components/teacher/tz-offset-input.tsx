"use client";
import { useEffect, useRef } from "react";

// Sends the browser's time-zone offset with the form, so the typed local time is stored correctly.
export function TzOffsetInput() {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.value = String(new Date().getTimezoneOffset());
  }, []);
  return <input ref={ref} type="hidden" name="tzOffset" defaultValue="0" />;
}
