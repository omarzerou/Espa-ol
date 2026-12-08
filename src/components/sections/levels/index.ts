import type { SectionVariation } from "../preview-shell";
import { LevelsStairs } from "./levels-stairs";

export { LevelsStairs };

/** Preview list for /[lang]/sections/levels/[variant]: only the chosen design remains. */
export const LEVELS_VARIATIONS: readonly SectionVariation[] = [{ slug: "1", name: "Staircase", Component: LevelsStairs }];
