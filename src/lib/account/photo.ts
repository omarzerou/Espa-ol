import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

export const PHOTO_BUCKET = "profile-photos";
export const MAX_PHOTO_BYTES = 300 * 1024;
const PHOTO_URL_SECONDS = 60 * 60;

/** Short-lived link to a profile photo. Call only for a profile the viewer may already see. */
export async function signedPhotoUrl(path: string | null | undefined): Promise<string | null> {
  if (!path) return null;
  const { data, error } = await createAdminClient().storage.from(PHOTO_BUCKET).createSignedUrl(path, PHOTO_URL_SECONDS);
  if (error) {
    console.error("signing profile photo failed:", error.message);
    return null;
  }
  return data.signedUrl;
}

/** WebP files start with "RIFF....WEBP". */
export function isWebp(bytes: Uint8Array): boolean {
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.slice(from, to));
  return bytes.length > 12 && ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP";
}
