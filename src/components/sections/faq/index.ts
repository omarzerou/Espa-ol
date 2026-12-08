import type { SectionVariation } from "../preview-shell";
import { FaqIndex } from "./faq-index";

export { FaqIndex };

/** Preview list for /[lang]/sections/faq/[variant]: only the chosen design remains. */
export const FAQ_VARIATIONS: readonly SectionVariation[] = [{ slug: "2", name: "Index", Component: FaqIndex }];
