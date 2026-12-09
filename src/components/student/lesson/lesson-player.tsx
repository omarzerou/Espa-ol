"use client";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import type { LessonVideoCopy } from "@/i18n/app/lesson-video-copy";
import styles from "./lesson.module.css";

// Lesson video with our own controls (play, ±10 s, volume, time, speed, subtitles, full screen).
// Only for files the browser plays itself (<video>); YouTube/Vimeo embeds keep their own controls.
// The control bar stays left-to-right in Arabic too, like every media player.

const SPEEDS = [1, 1.25, 1.5, 0.75] as const;
const SKIP_SECONDS = 10;

interface LessonPlayerProps {
  src: string;
  badges: readonly string[];
  copy: LessonVideoCopy["player"];
}

function clock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const s = Math.floor(seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rest = String(s % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${rest}` : `${m}:${rest}`;
}

/** Shows the first subtitle track (or none); the browser draws it over the video. */
function showFirstTrack(tracks: TextTrackList, show: boolean): void {
  for (let i = 0; i < tracks.length; i++) tracks[i].mode = show && i === 0 ? "showing" : "disabled";
}

const PATHS = {
  play: "M8 17.175V6.825q0-.425.3-.713t.7-.287q.125 0 .263.037t.262.113l8.15 5.175q.225.15.338.375t.112.475t-.112.475t-.338.375l-8.15 5.175q-.125.075-.262.113T9 18.175q-.4 0-.7-.288t-.3-.712",
  pause: "M16 19q-.825 0-1.412-.587T14 17V7q0-.825.588-1.412T16 5t1.413.588T18 7v10q0 .825-.587 1.413T16 19m-8 0q-.825 0-1.412-.587T6 17V7q0-.825.588-1.412T8 5t1.413.588T10 7v10q0 .825-.587 1.413T8 19",
  back: "M12 5V2.5L8 6l4 3.5V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8",
  forward: "M12 5V2.5L16 6l-4 3.5V7a6 6 0 1 0 6 6h2a8 8 0 1 1-8-8",
  volume: "M7 15H4q-.425 0-.712-.288T3 14v-4q0-.425.288-.712T4 9h3l3.3-3.3q.475-.475 1.088-.213t.612.938v11.15q0 .675-.612.938T10.3 18.3zm9.5-3q0 1.05-.475 1.988t-1.25 1.537q-.25.15-.513.013T14 15.1V8.85q0-.3.263-.437t.512.012q.775.625 1.25 1.575t.475 2",
  muted: "M7 15H4q-.425 0-.712-.288T3 14v-4q0-.425.288-.712T4 9h3l3.3-3.3q.475-.475 1.088-.213t.612.938v11.15q0 .675-.612.938T10.3 18.3zm12-1.6l-1.9 1.9l-1.4-1.4l1.9-1.9l-1.9-1.9l1.4-1.4l1.9 1.9l1.9-1.9l1.4 1.4l-1.9 1.9l1.9 1.9l-1.4 1.4z",
  subtitles: "M5 20q-.825 0-1.412-.587T3 18V6q0-.825.588-1.412T5 4h14q.825 0 1.413.588T21 6v12q0 .825-.587 1.413T19 20zm2-5h3q.425 0 .713-.288T11 14v-.5h-1.5v.5h-2v-4h2v.5H11V10q0-.425-.288-.712T10 9H7q-.425 0-.712.288T6 10v4q0 .425.288.713T7 15m7 0h3q.425 0 .713-.288T18 14v-.5h-1.5v.5h-2v-4h2v.5H18V10q0-.425-.288-.712T17 9h-3q-.425 0-.712.288T13 10v4q0 .425.288.713T14 15",
  expand: "M5 19h2v2H3v-4h2zm14 0v-2h2v4h-4v-2zM5 5v2H3V3h4v2zm14 0h-2V3h4v4h-2z",
  shrink: "M7 17H5v-2h4v4H7zm10 0v2h-2v-4h4v2zM7 7V5h2v4H5V7zm10 0h2v2h-4V5h2z",
} as const;

function Glyph({ d, size = 22 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <path fill="currentColor" d={d} />
    </svg>
  );
}

interface ControlButtonProps {
  label: string;
  onClick: () => void;
  pressed?: boolean;
  children: ReactNode;
}

function ControlButton({ label, onClick, pressed, children }: ControlButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-white transition hover:bg-white/15 active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100"
    >
      {children}
    </button>
  );
}

function SkipGlyph({ d }: { d: string }) {
  return (
    <span className="relative inline-flex">
      <Glyph d={d} />
      <span className="absolute inset-0 flex items-center justify-center pt-[5px] text-[7px] font-bold">10</span>
    </span>
  );
}

export function LessonPlayer({ src, badges, copy }: LessonPlayerProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [speed, setSpeed] = useState<number>(1);
  const [hasTracks, setHasTracks] = useState(false);
  const [captions, setCaptions] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [failed, setFailed] = useState(false);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => setPlaying(false));
    } else {
      video.pause();
    }
  }, []);

  const skip = useCallback((delta: number) => {
    const video = videoRef.current;
    if (!video) return;
    const end = Number.isFinite(video.duration) ? video.duration : video.currentTime + delta;
    video.currentTime = Math.min(Math.max(0, video.currentTime + delta), end);
  }, []);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    if (!video.muted && video.volume === 0) video.volume = 0.5;
  }, []);

  const cycleSpeed = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const at = SPEEDS.findIndex((s) => s === video.playbackRate);
    video.playbackRate = SPEEDS[(at + 1) % SPEEDS.length];
  }, []);

  const toggleCaptions = useCallback(() => {
    const tracks = videoRef.current?.textTracks;
    if (!tracks || tracks.length === 0) return;
    const show = tracks[0].mode !== "showing";
    showFirstTrack(tracks, show);
    setCaptions(show);
  }, []);

  const toggleFullscreen = useCallback(() => {
    const frame = frameRef.current;
    const video = videoRef.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (!frame) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => undefined);
    } else if (typeof frame.requestFullscreen === "function") {
      frame.requestFullscreen().catch(() => undefined);
    } else {
      video?.webkitEnterFullscreen?.(); // iPhone Safari only has full screen on the video itself.
    }
  }, []);

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === frameRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  useEffect(() => {
    const tracks = videoRef.current?.textTracks;
    if (!tracks) return;
    const sync = () => setHasTracks(tracks.length > 0);
    sync();
    tracks.addEventListener("addtrack", sync);
    return () => tracks.removeEventListener("addtrack", sync);
  }, []);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLButtonElement) return;
    const actions: Record<string, () => void> = {
      " ": togglePlay,
      k: togglePlay,
      ArrowLeft: () => skip(-SKIP_SECONDS),
      ArrowRight: () => skip(SKIP_SECONDS),
      m: toggleMute,
      f: toggleFullscreen,
    };
    const action = actions[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  };

  const progress = duration > 0 ? Math.min(100, (time / duration) * 100) : 0;
  const loaded = duration > 0 ? Math.min(100, (buffered / duration) * 100) : 0;
  const barVisibility = playing
    ? "opacity-0 focus-within:opacity-100 group-hover/player:opacity-100 group-focus-visible/player:opacity-100"
    : "opacity-100";

  return (
    <div
      ref={frameRef}
      tabIndex={0}
      onKeyDown={onKeyDown}
      data-fs={fullscreen}
      className="group/player relative aspect-video w-full overflow-hidden bg-[radial-gradient(120%_90%_at_30%_30%,#8a1f4c_0%,#2a0a18_55%,#140910_100%)] outline-none focus-visible:ring-4 focus-visible:ring-rose-300/70 data-[fs=true]:aspect-auto data-[fs=true]:h-full"
    >
      <video
        ref={videoRef}
        src={src}
        playsInline
        preload="metadata"
        controlsList="nodownload"
        onContextMenu={(e) => e.preventDefault()}
        onClick={togglePlay}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onDurationChange={(e) => setDuration(e.currentTarget.duration)}
        onProgress={(e) => {
          const b = e.currentTarget.buffered;
          if (b.length) setBuffered(b.end(b.length - 1));
        }}
        onVolumeChange={(e) => {
          setMuted(e.currentTarget.muted);
          setVolume(e.currentTarget.volume);
        }}
        onRateChange={(e) => setSpeed(e.currentTarget.playbackRate)}
        onError={() => setFailed(true)}
        className="absolute inset-0 h-full w-full object-contain"
      />

      {badges.length ? (
        <div className={`pointer-events-none absolute start-4 top-4 flex flex-wrap gap-2 transition-opacity motion-reduce:transition-none ${playing ? "opacity-0" : "opacity-100"}`}>
          {badges.map((b) => (
            <span key={b} className="inline-flex h-[22px] items-center whitespace-nowrap rounded-full bg-white/15 px-2.5 text-[11px] font-semibold text-white backdrop-blur">{b}</span>
          ))}
        </div>
      ) : null}

      {failed ? (
        <p role="alert" className="absolute inset-x-6 top-1/2 -translate-y-1/2 text-center text-[15px] text-white/90">{copy.error}</p>
      ) : null}

      {!failed && !playing ? (
        <button
          type="button"
          onClick={togglePlay}
          aria-label={copy.play}
          className={`${styles.ring} absolute left-1/2 top-1/2 flex size-[72px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#4a1026] transition-transform hover:scale-105 motion-reduce:transition-none md:size-[88px]`}
        >
          <Glyph d={PATHS.play} size={44} />
        </button>
      ) : null}

      {!failed ? (
        <div dir="ltr" className={`absolute inset-x-0 bottom-0 flex flex-col gap-1.5 bg-gradient-to-b from-transparent to-black/70 px-2 pb-2 pt-8 transition-opacity motion-reduce:transition-none md:px-4 ${barVisibility}`}>
          <div className="relative mx-1 h-4">
            <div className="pointer-events-none absolute inset-x-0 top-1/2 h-[5px] -translate-y-1/2 overflow-hidden rounded-full bg-white/25">
              <div className="absolute inset-y-0 left-0 bg-white/25" style={{ width: `${loaded}%` }} />
              <div className="absolute inset-y-0 left-0 rounded-full bg-rose-500" style={{ width: `${progress}%` }} />
            </div>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_0_4px_rgb(217_58_111/0.4)]"
              style={{ left: `${progress}%` }}
            />
            <input
              type="range"
              min={0}
              max={duration || 0}
              step={0.1}
              value={Math.min(time, duration || 0)}
              onChange={(e) => {
                const video = videoRef.current;
                if (video) video.currentTime = Number(e.target.value);
              }}
              aria-label={copy.seek}
              aria-valuetext={`${clock(time)} / ${clock(duration)}`}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          </div>

          <div className="flex items-center gap-0.5 text-white sm:gap-1">
            <ControlButton label={playing ? copy.pause : copy.play} onClick={togglePlay}>
              <Glyph d={playing ? PATHS.pause : PATHS.play} size={26} />
            </ControlButton>
            <ControlButton label={copy.back10} onClick={() => skip(-SKIP_SECONDS)}>
              <SkipGlyph d={PATHS.back} />
            </ControlButton>
            <ControlButton label={copy.forward10} onClick={() => skip(SKIP_SECONDS)}>
              <SkipGlyph d={PATHS.forward} />
            </ControlButton>
            <ControlButton label={muted ? copy.unmute : copy.mute} onClick={toggleMute} pressed={muted}>
              <Glyph d={muted || volume === 0 ? PATHS.muted : PATHS.volume} />
            </ControlButton>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={muted ? 0 : volume}
              onChange={(e) => {
                const video = videoRef.current;
                if (!video) return;
                video.volume = Number(e.target.value);
                video.muted = video.volume === 0;
              }}
              aria-label={copy.volume}
              className="hidden h-1 w-20 cursor-pointer accent-rose-500 sm:block"
            />
            <span className="ms-1.5 whitespace-nowrap text-[12px] tabular-nums opacity-90">{clock(time)} / {clock(duration)}</span>
            <span className="flex-1" />
            <button
              type="button"
              onClick={cycleSpeed}
              aria-label={`${copy.speed}: ${speed}×`}
              title={copy.speed}
              className="inline-flex h-[26px] shrink-0 items-center rounded-full bg-white/15 px-2.5 text-[12px] font-semibold tabular-nums transition hover:bg-white/25 motion-reduce:transition-none"
            >
              {speed}×
            </button>
            {hasTracks ? (
              <ControlButton label={copy.subtitles} onClick={toggleCaptions} pressed={captions}>
                <Glyph d={PATHS.subtitles} />
              </ControlButton>
            ) : null}
            <ControlButton label={fullscreen ? copy.exitFullscreen : copy.fullscreen} onClick={toggleFullscreen}>
              <Glyph d={fullscreen ? PATHS.shrink : PATHS.expand} />
            </ControlButton>
          </div>
        </div>
      ) : null}
    </div>
  );
}
