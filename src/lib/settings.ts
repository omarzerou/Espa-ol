import "server-only";
import { getPublicSettings } from "@/lib/public-settings";

// WhatsApp number set in Admin > Settings; falls back to the constant in config/site.ts.
export async function getWhatsappNumber(): Promise<string> {
  return (await getPublicSettings()).whatsappNumber;
}
