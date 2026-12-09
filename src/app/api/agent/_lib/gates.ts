import type { DecisionRequest } from "@/shared/schemas/api";

type Resolve = (decision: DecisionRequest) => void;

// shortcut: in-process map keyed by session+step, so a decision only reaches a run on the same
// server instance and a second concurrent run of one session replaces the first's gate; move to
// a shared pub/sub (Redis, DB) before running more than one instance.
// globalThis keeps a single map across route bundles and dev hot reloads.
const holder = globalThis as typeof globalThis & { __veritasGates?: Map<string, Resolve> };
const gates = (holder.__veritasGates ??= new Map<string, Resolve>());
const key = (sessionId: string, stepId: string) => `${sessionId}:${stepId}`;

/** Parks the run until `/api/agent/decision` answers this gate or the run is aborted. */
export function waitForDecision(
  sessionId: string,
  stepId: string,
  signal: AbortSignal,
): Promise<DecisionRequest> {
  const k = key(sessionId, stepId);
  return new Promise((resolve, reject) => {
    const onAbort = () => {
      gates.delete(k);
      reject(signal.reason);
    };
    if (signal.aborted) return onAbort();
    signal.addEventListener("abort", onAbort, { once: true });
    gates.set(k, (decision) => {
      signal.removeEventListener("abort", onAbort);
      resolve(decision);
    });
  });
}

/** Returns false when no run is waiting on this gate. */
export function resolveDecision(decision: DecisionRequest): boolean {
  const k = key(decision.sessionId, decision.stepId);
  const resolve = gates.get(k);
  if (!resolve) return false;
  gates.delete(k);
  resolve(decision);
  return true;
}
