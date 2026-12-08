import type { SectionVariation } from "../preview-shell";
import { PlansPair } from "./plans-pair";

export { PlansPair };

/** Preview list for /[lang]/sections/plans/[variant]: only the chosen design remains. */
export const PLANS_VARIATIONS: readonly SectionVariation[] = [{ slug: "1", name: "Pair", Component: PlansPair }];
