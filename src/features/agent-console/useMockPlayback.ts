import { useEffect } from "react";
import { useAgentStore } from "./useAgentStore";

/** Reveals one scripted step per tick while the run is streaming; stand-in for the SSE stream. */
export function useMockPlayback(intervalMs = 900) {
  const status = useAgentStore((s) => s.status);
  useEffect(() => {
    if (status !== "streaming") return;
    const id = setInterval(() => useAgentStore.getState().advance(), intervalMs);
    return () => clearInterval(id);
  }, [status, intervalMs]);
}
