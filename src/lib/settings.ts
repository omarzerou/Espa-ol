import "server-only";
import { SITE_CONFIG } from "@/config/site";
import { createClient } from "@/lib/supabase/server";

// WhatsApp number set in Admin > Settings; falls back to the constant in config/site.ts.
export async function getWhatsappNumber(): Promise<string> {
  const supabase = await createClient();
  const { data } = await supabase.from("app_settings").select("value").eq("key", "whatsapp_number").maybeSingle();
  return data?.value || SITE_CONFIG.whatsappNumber;
}
