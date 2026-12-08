"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

interface IntroContextValue {
  /** Increments on every replay; the stage restarts its intro when it changes. */
  runId: number;
  replay: () => void;
}

const IntroContext = createContext<IntroContextValue>({
  runId: 0,
  replay: () => {},
});

// Lets the header's replay button (outside the stage) restart the stage's intro.
export function IntroProvider({ children }: { children: ReactNode }) {
  const [runId, setRunId] = useState(0);
  const replay = useCallback(() => setRunId((id) => id + 1), []);
  const value = useMemo(() => ({ runId, replay }), [runId, replay]);
  return <IntroContext value={value}>{children}</IntroContext>;
}

export const useIntro = () => useContext(IntroContext);
