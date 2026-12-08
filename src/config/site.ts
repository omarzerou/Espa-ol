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
  whatsappNumber: "",
} as const;

export function buildWhatsappUrl(message: string): string | null {
  if (!SITE_CONFIG.whatsappNumber) return null;
  return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
