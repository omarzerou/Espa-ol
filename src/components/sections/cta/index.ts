import type { SectionVariation } from "../preview-shell";
import { CtaTicket } from "./cta-ticket";

export { CtaTicket };

/** Preview list for /[lang]/sections/cta/[variant]: only the chosen design remains. */
export const CTA_VARIATIONS: readonly SectionVariation[] = [{ slug: "3", name: "Ticket", Component: CtaTicket }];
