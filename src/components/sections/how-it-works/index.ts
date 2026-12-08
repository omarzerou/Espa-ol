import type { SectionVariation } from "../preview-shell";
import { HowPath } from "./how-path";

export { HowPath };

/** Preview list for /[lang]/sections/how/[variant]: only the chosen design remains. */
export const HOW_VARIATIONS: readonly SectionVariation[] = [{ slug: "2", name: "The path", Component: HowPath }];
