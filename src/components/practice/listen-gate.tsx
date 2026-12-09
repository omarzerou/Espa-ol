"use client";
import type { ReactNode } from "react";
import { useSpeechSupported } from "@/lib/practice/speech";

/** Shows its children where Spanish can be heard: recordings, or a browser that can read aloud. */
export function ListenGate({ children, hasRecordings = false }: { children: ReactNode; hasRecordings?: boolean }) {
  return useSpeechSupported() || hasRecordings ? <>{children}</> : null;
}
