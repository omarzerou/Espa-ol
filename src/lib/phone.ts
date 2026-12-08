// Phone numbers are stored as digits with the country code (e.g. 212600000000), the format
// wa.me links need.

const PHONE_RE = /^\d{8,15}$/;

/** "" for an empty field, the digits for a valid number, null for an invalid one. */
export function parsePhone(raw: string): string | null {
  const digits = raw.trim().replace(/^00/, "").replace(/[\s+\-().]/g, "");
  if (digits === "") return "";
  return PHONE_RE.test(digits) ? digits : null;
}

/** wa.me link to a person's own number, with an optional prefilled message. */
export function whatsappTo(phone: string | null | undefined, message = ""): string | null {
  if (!phone || !PHONE_RE.test(phone)) return null;
  return `https://wa.me/${phone}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}
