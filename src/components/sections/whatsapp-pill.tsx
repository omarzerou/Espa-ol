// WhatsApp pill in the sections' style (plum, white or outline). Inert until a number is set in config/site.ts.
import { WhatsappIcon } from "@/components/whatsapp-button";
import { buildWhatsappUrl } from "@/config/site";
import styles from "./plans/plans.module.css";

interface WhatsappPillProps {
  label: string;
  message: string;
  notConfigured: string;
  tone?: "solid" | "light" | "outline";
  className?: string;
  /** Number from Admin > Settings. */
  number?: string;
}

const TONE_CLASS = {
  solid: "",
  light: styles.planButtonLight,
  outline: styles.planButtonOutline,
} as const;

export function WhatsappPill({ label, message, notConfigured, tone = "solid", className = "", number }: WhatsappPillProps) {
  const url = buildWhatsappUrl(message, number);
  const classes = `${styles.planButton} ${TONE_CLASS[tone]} ${className}`;
  const content = (
    <>
      <WhatsappIcon className="h-[18px] w-[18px]" />
      {label}
    </>
  );

  if (!url) {
    return (
      <button type="button" aria-disabled="true" title={notConfigured} className={`${classes} cursor-not-allowed`}>
        {content}
        <span className="sr-only">({notConfigured})</span>
      </button>
    );
  }
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className={classes}>
      {content}
    </a>
  );
}
