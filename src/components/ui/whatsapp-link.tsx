import { WhatsappIcon } from "@/components/whatsapp-button";
import { whatsappTo } from "@/lib/phone";

interface WhatsappLinkProps {
  phone: string | null | undefined;
  label: string;
  message?: string;
  /** Show the label next to the icon (otherwise it is only for screen readers). */
  showLabel?: boolean;
}

// Opens a WhatsApp chat with one person. Renders nothing when she has no valid number.
export function WhatsappLink({ phone, label, message, showLabel = false }: WhatsappLinkProps) {
  const href = whatsappTo(phone, message);
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      title={label}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full bg-whatsapp font-semibold text-white transition-colors hover:bg-[#20c05c] ${showLabel ? "px-3.5 py-2 text-[13px]" : "p-2"}`}
    >
      <WhatsappIcon className="h-4 w-4" />
      {showLabel ? label : <span className="sr-only">{label}</span>}
    </a>
  );
}
