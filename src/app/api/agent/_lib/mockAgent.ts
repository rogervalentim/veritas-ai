import { MOCK_RUN } from "@/features/agent-console/mocks";
import type { AgentEvent } from "@/shared/schemas/api";
import { waitForDecision } from "./gates";

interface Delays {
  stepMs: number;
  tokenMs: number;
}

function sleep(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const onAbort = () => {
      clearTimeout(timer);
      reject(signal.reason);
    };
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    if (signal.aborted) return onAbort();
    signal.addEventListener("abort", onAbort, { once: true });
  });
}

/**
 * Replays the demo run as agent events, streaming text word by word and parking at each
 * HITL gate until a decision arrives. Throws the abort reason as soon as `signal` aborts.
 */
export async function* runMockAgent(
  sessionId: string,
  signal: AbortSignal,
  { stepMs, tokenMs }: Delays = { stepMs: 700, tokenMs: 25 },
): AsyncGenerator<AgentEvent> {
  for (const step of MOCK_RUN) {
    await sleep(stepMs, signal);
    switch (step.kind) {
      case "THOUGHT":
      case "FINAL_OUTPUT": {
        const text = step.kind === "THOUGHT" ? step.text : step.markdown;
        yield {
          type: "step_start",
          step: step.kind === "THOUGHT" ? { ...step, text: "" } : { ...step, markdown: "" },
        };
        for (const delta of text.match(/\S+\s*|\s+/g) ?? []) {
          await sleep(tokenMs, signal);
          yield { type: "token", stepId: step.id, delta };
        }
        break;
      }
      case "TOOL_CALL":
        yield { type: "tool_request", step };
        break;
      case "HITL_GATE": {
        yield { type: "hitl_required", step };
        const decision = await waitForDecision(sessionId, step.id, signal);
        if (decision.action === "reject") {
          yield { type: "done", status: "rejected", reason: decision.reason };
          return;
        }
        break;
      }
    }
  }
  yield { type: "done", status: "completed" };
}
