"use client";
import { useSyncExternalStore } from "react";

// Spanish text-to-speech with the browser's own voices (Web Speech API).

const noop = () => () => {};

/** True in browsers that can read text aloud; false on the server and where unsupported. */
export function useSpeechSupported(): boolean {
  return useSyncExternalStore(noop, () => "speechSynthesis" in window, () => false);
}

export function speakSpanish(text: string, rate = 0.85): void {
  if (!("speechSynthesis" in window)) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "es-ES";
  utterance.rate = rate;
  const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith("es"));
  if (voice) utterance.voice = voice;
  synth.speak(utterance);
}
