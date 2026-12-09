"use client";
import { createContext, createElement, useCallback, useContext, useSyncExternalStore, type ReactNode } from "react";
import { audioKey, type AudioMap } from "@/lib/content/audio";

// Spanish pronunciation. A recording uploaded by the teacher (lesson audio named after the word)
// always wins; otherwise the browser reads the word with the most natural Spanish voice it has.

const noop = () => () => {};

/** True in browsers that can read text aloud; false on the server and where unsupported. */
export function useSpeechSupported(): boolean {
  return useSyncExternalStore(noop, () => "speechSynthesis" in window, () => false);
}

// Higher is better: natural/neural voices first, then Spain Spanish, then any Spanish.
function voiceScore(v: SpeechSynthesisVoice): number {
  const name = v.name.toLowerCase();
  const lang = v.lang.toLowerCase().replace("_", "-");
  if (!lang.startsWith("es")) return -1;
  let score = 0;
  if (lang === "es-es") score += 20;
  if (/natural|neural|online|premium|enhanced|wavenet/.test(name)) score += 40;
  if (/google/.test(name)) score += 25;
  if (/elvira|alvaro|álvaro|helena|laura|lucia|lucía|monica|mónica|paulina|dalia/.test(name)) score += 10;
  if (v.localService === false) score += 5;
  return score;
}

function bestSpanishVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  return voices.reduce<SpeechSynthesisVoice | undefined>((best, v) => (voiceScore(v) > (best ? voiceScore(best) : -1) ? v : best), undefined);
}

export function speakSpanish(text: string, rate = 0.9): void {
  if (!("speechSynthesis" in window)) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "es-ES";
  utterance.rate = rate;
  const voice = bestSpanishVoice();
  if (voice) utterance.voice = voice;
  synth.speak(utterance);
}

let current: HTMLAudioElement | null = null;

function playRecording(url: string, rate: number): void {
  current?.pause();
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  const audio = new Audio(url);
  audio.playbackRate = rate < 0.8 ? 0.75 : 1;
  current = audio;
  void audio.play().catch(() => undefined);
}

const AudioContext_ = createContext<AudioMap>({});

/** Gives the components below the recordings of the lesson(s) on screen. */
export function SpeechProvider({ audio, children }: { audio: AudioMap; children: ReactNode }) {
  return createElement(AudioContext_.Provider, { value: audio }, children);
}

/** Speaks Spanish text: the teacher's recording if there is one, else the browser voice. */
export function useSpeaker() {
  const audio = useContext(AudioContext_);
  const supported = useSpeechSupported();
  const speak = useCallback(
    (text: string, rate = 0.9) => {
      const url = audio[audioKey(text)];
      if (url) playRecording(url, rate);
      else speakSpanish(text, rate);
    },
    [audio],
  );
  const canSpeak = useCallback((text: string) => !!audio[audioKey(text)] || supported, [audio, supported]);
  return { speak, canSpeak };
}
