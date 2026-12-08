import "server-only";
import { createClient as createPlainClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import { SITE_CONFIG } from "@/config/site";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "@/lib/supabase/env";

// Settings from Admin > Settings that anyone may read (WhatsApp, contact, social links,
// maintenance). Cached for everyone and refreshed when the admin saves.

export const SETTINGS_TAG = "app-settings";

export interface PublicSettings {
  whatsappNumber: string;
  contactEmail: string;
  instagramUrl: string;
  tiktokUrl: string;
  youtubeUrl: string;
  maintenance: boolean;
  maintenanceMessage: string;
  expiryWarningDays: number;
  liveMaxStudents: number;
  teachersEditLessons: boolean;
}

function intOr(value: string | undefined, fallback: number, min: number, max: number): number {
  const n = Number.parseInt(value ?? "", 10);
  return Number.isFinite(n) && n >= min && n <= max ? n : fallback;
}

export async function getPublicSettings(): Promise<PublicSettings> {
  "use cache";
  cacheTag(SETTINGS_TAG);
  cacheLife("hours");
  const supabase = createPlainClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false } });
  const { data, error } = await supabase.from("app_settings").select("key, value");
  if (error) console.error("settings read failed:", error.code);
  const s = Object.fromEntries((data ?? []).map((r) => [r.key as string, r.value as string]));
  return {
    whatsappNumber: s.whatsapp_number || SITE_CONFIG.whatsappNumber,
    contactEmail: s.contact_email ?? "",
    instagramUrl: s.instagram_url ?? "",
    tiktokUrl: s.tiktok_url ?? "",
    youtubeUrl: s.youtube_url ?? "",
    maintenance: s.maintenance_mode === "true",
    maintenanceMessage: s.maintenance_message ?? "",
    expiryWarningDays: intOr(s.expiry_warning_days, 3, 0, 30),
    liveMaxStudents: intOr(s.live_max_students, 15, 1, 50),
    teachersEditLessons: s.teachers_edit_lessons === "true",
  };
}
