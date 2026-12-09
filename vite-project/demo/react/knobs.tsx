/**
 * Values of the knobs of an example (radios above it, ../knobs.ts) for its component. In an example:
 *
 *   import { useKnobs } from "../../knobs.tsx";
 *   const knob = useKnobs();
 *   show({ position: knob<Position>("position") });
 *
 * The lines with useKnobs are removed from the code shown, the calls replaced with the values.
 */
import { createContext, useContext } from "react";

import type { KnobValues } from "../../../demo/knobs.ts";

export const KnobsContext = createContext<KnobValues>({});

export function useKnobs() {
  const values = useContext(KnobsContext);
  return <T extends string | number | boolean = string>(name: string): T =>
    values[name] as T;
}
