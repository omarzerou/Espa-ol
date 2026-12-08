import { buildWhatsappUrl } from "@/config/site";
import { WhatsappIcon } from "./whatsapp-button";

interface FloatingWhatsappProps {
  label: string;
  message: string;
  notConfiguredLabel: string;
  /** Number from Admin > Settings. */
  number?: string;
}

// Corner button with a "contact us" bubble. Official WhatsApp circle: #25D366 with a white logo.
// It stays bottom-right in both languages, where people expect it.
export function FloatingWhatsapp({ label, message, notConfiguredLabel, number }: FloatingWhatsappProps) {
  const url = buildWhatsappUrl(message, number);
  const content = (
    <>
      <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-white shadow-[0_6px_20px_rgb(37_211_102/0.45)] transition-transform group-hover:scale-105 group-active:scale-95 motion-reduce:transition-none">
        <span aria-hidden="true" className="absolute inset-0 animate-ping-soft rounded-full bg-whatsapp motion-reduce:hidden" />
        <WhatsappIcon className="relative h-7 w-7" />
      </span>
      <span
        dir="auto"
        className="rounded-full bg-white px-4 py-2 text-sm font-bold text-ink shadow-lg ring-1 ring-line"
      >
        {label}
      </span>
    </>
  );
  const position =
    "group fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-5 z-30 flex flex-row-reverse items-center gap-2";

  if (!url) {
    return (
      <button
        type="button"
        aria-disabled="true"
        aria-label={`${label} (${notConfiguredLabel})`}
        title={notConfiguredLabel}
        dir="ltr"
        data-floating-whatsapp
        className={`${position} cursor-not-allowed`}
      >
        {content}
      </button>
    );
  }

  return (
    <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`${label} (WhatsApp)`} dir="ltr" data-floating-whatsapp className={position}>
      {content}
    </a>
  );
}
