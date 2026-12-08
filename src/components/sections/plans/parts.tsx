// Pieces shared by the three "Subscriptions" variations.
import { WhatsappIcon } from "@/components/whatsapp-button";
import { buildWhatsappUrl } from "@/config/site";
import base from "../how-it-works/how.module.css";
import type { PlanId, PlansCopy } from "./copy";
import styles from "./plans.module.css";

export function PlansHeader({ copy, centered = false }: { copy: PlansCopy; centered?: boolean }) {
  return (
    <header
      data-reveal
      className={
        centered
          ? "mx-auto max-w-2xl text-center"
          : "flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-10"
      }
    >
      <div>
        <p className={`${base.mono} text-rose-600`}>{copy.eyebrow}</p>
        <h2 id="plans-title" className={`${base.display} mt-3 text-[40px] md:text-[52px]`}>
          {copy.title}
        </h2>
      </div>
      <p className={`${base.body} max-w-sm md:pb-2 ${centered ? "mx-auto mt-3" : ""}`}>{copy.lead}</p>
    </header>
  );
}

interface PlanButtonProps {
  copy: PlansCopy;
  plan: PlanId;
  /** "solid" = plum pill (on white), "light" = white pill (on plum). */
  tone?: "solid" | "light";
  /** Button text; defaults to the generic "choose on WhatsApp". */
  label?: string;
  className?: string;
  /** Number from Admin > Settings. */
  number?: string;
}

/** Opens WhatsApp with the plan already named. Until a number is configured it is inert. */
export function PlanButton({ copy, plan, tone = "solid", label, className = "", number }: PlanButtonProps) {
  const url = buildWhatsappUrl(`${copy.message} (${copy.plans[plan].name})`, number);
  const classes = `${styles.planButton} ${tone === "light" ? styles.planButtonLight : ""} ${className}`;
  const content = (
    <>
      <WhatsappIcon className="h-[18px] w-[18px]" />
      {label ?? copy.choose}
    </>
  );

  if (!url) {
    return (
      <button type="button" aria-disabled="true" title={copy.notConfigured} className={`${classes} cursor-not-allowed`}>
        {content}
        <span className="sr-only">({copy.notConfigured})</span>
      </button>
    );
  }
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className={classes}>
      {content}
    </a>
  );
}

export function PayMethods({ copy, className = "" }: { copy: PlansCopy; className?: string }) {
  return (
    <p className={`flex flex-wrap items-center gap-2 ${className}`}>
      <span className={`${base.mono} me-1 text-subtle`}>{copy.payLabel}</span>
      {copy.payMethods.map((method) => (
        <span key={method} className={styles.payChip}>
          {method}
        </span>
      ))}
    </p>
  );
}

export function CheckMark({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" className={className}>
      <path d="M3.5 8.5l3 3 6-7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
