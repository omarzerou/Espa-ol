"use client";
import type { ReactNode } from "react";
import { useSpeechSupported } from "@/lib/practice/speech";

/** Shows its children only in browsers that can read Spanish aloud. */
export function ListenGate({ children }: { children: ReactNode }) {
  return useSpeechSupported() ? <>{children}</> : null;
}
