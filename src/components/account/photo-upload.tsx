"use client";
import { useRef, useState } from "react";
import { uploadMyPhoto } from "@/lib/account/actions";

const SIZE = 320;
const QUALITY = 0.85;

/** Center-crops the picked image to a square and re-encodes it as a small WebP. Redrawing it
 *  on a canvas also drops the photo's metadata (camera, location). */
async function toSquareWebp(file: File): Promise<Blob | null> {
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return null;
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, SIZE, SIZE);
  bitmap.close();
  return new Promise((resolve) => canvas.toBlob(resolve, "image/webp", QUALITY));
}

interface PhotoUploadProps {
  lang: string;
  hasPhoto: boolean;
  labels: { choose: string; change: string; saving: string; error: string };
}

export function PhotoUpload({ lang, hasPhoto, labels }: PhotoUploadProps) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setFailed(false);
    const blob = await toSquareWebp(file);
    if (!blob) {
      setBusy(false);
      setFailed(true);
      return;
    }
    const data = new FormData();
    data.set("lang", lang);
    data.set("photo", new File([blob], "photo.webp", { type: "image/webp" }));
    await uploadMyPhoto(data);
  }

  return (
    <div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/heic" className="sr-only" disabled={busy} onChange={(e) => onFile(e.target.files?.[0])} />
      <button
        type="button"
        onClick={() => input.current?.click()}
        disabled={busy}
        className="rounded-full bg-rose-600 px-4 py-2 text-[13.5px] font-semibold text-white shadow-[inset_0_-2px_0_rgb(0_0_0/0.15)] transition hover:bg-rose-700 disabled:opacity-60"
      >
        {busy ? labels.saving : hasPhoto ? labels.change : labels.choose}
      </button>
      {failed ? <p role="alert" className="mt-2 text-[13px] text-rose-700">{labels.error}</p> : null}
    </div>
  );
}
