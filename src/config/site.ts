import type { Locale } from "@/i18n/config";

// Datos de la marca. Nombre, dominio y número se cambian solo aquí.
export const SITE_CONFIG = {
  // Nombre de la marca en cada idioma; de momento el logo es este texto.
  brandName: {
    ar: "الإسبانية مع سارة",
    es: "Español con Sara",
  } satisfies Record<Locale, string>,
  // Dominio donde se publicará la web.
  siteUrl: "https://profesara.com",
  // Número de WhatsApp en formato internacional, sin "+" ni espacios (ej: 212600000000).
  whatsappNumber: "", // PLACEHOLDER: pendiente del número real
} as const;

// `number` lets the app pass the number saved in Admin > Settings.
export function buildWhatsappUrl(message: string, number: string = SITE_CONFIG.whatsappNumber): string | null {
  if (!number) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
