import { create } from "zustand";
import type { Step } from "@/shared/schemas/agent";
import type { AgentEvent } from "@/shared/schemas/api";

export type RunStatus =
  | "idle"
  | "streaming"
  | "awaiting_approval"
  | "completed"
  | "rejected"
  | "failed";

export type GateDecision = "approved" | "rejected";

interface AgentState {
  status: RunStatus;
  steps: Step[];
  /** Streamed text per step id, kept apart from `steps` so a token re-renders only its text node. */
  buffers: Record<string, string>;
  decisions: Record<string, GateDecision>;
  rejectionReason: string | null;
  error: string | null;
  selectedStepId: string | null;
  start: () => void;
  receive: (event: AgentEvent) => void;
  approve: () => void;
  reject: (reason: string) => void;
  fail: (message: string) => void;
  reset: () => void;
  selectStep: (id: string) => void;
}

const initial = {
  status: "idle" as RunStatus,
  steps: [] as Step[],
  buffers: {} as Record<string, string>,
  decisions: {} as Record<string, GateDecision>,
  rejectionReason: null,
  error: null,
  selectedStepId: null,
};

const isActive = (status: RunStatus) => status === "streaming" || status === "awaiting_approval";

/** Writes the streamed text into the last step once it is finished, so `steps` holds the full run. */
function settle(steps: Step[], buffers: Record<string, string>): Step[] {
  const last = steps.at(-1);
  const text = last ? buffers[last.id] : undefined;
  if (!last || text === undefined) return steps;
  if (last.kind === "THOUGHT") return [...steps.slice(0, -1), { ...last, text }];
  if (last.kind === "FINAL_OUTPUT") return [...steps.slice(0, -1), { ...last, markdown: text }];
  return steps;
}

// Invalid transitions are no-ops so stray keyboard shortcuts or late stream events can't corrupt the run.
export const useAgentStore = create<AgentState>()((set, get) => ({
  ...initial,

  start: () => {
    if (isActive(get().status)) return;
    set({ ...initial, status: "streaming" });
  },

  receive: (event) => {
    const { status, steps, buffers } = get();
    if (status !== "streaming") return;
    switch (event.type) {
      case "token":
        return set({
          buffers: { ...buffers, [event.stepId]: (buffers[event.stepId] ?? "") + event.delta },
        });
      case "step_start":
      case "tool_request":
      case "hitl_required":
        return set({
          steps: [...settle(steps, buffers), event.step],
          selectedStepId: event.step.id,
          status: event.type === "hitl_required" ? "awaiting_approval" : "streaming",
        });
      case "done":
        return set({
          steps: settle(steps, buffers),
          status: event.status,
          rejectionReason: event.reason ?? null,
        });
      case "error":
        return set({ steps: settle(steps, buffers), status: "failed", error: event.error.message });
    }
  },

  approve: () => {
    const { status, steps, decisions } = get();
    if (status !== "awaiting_approval") return;
    const gate = steps[steps.length - 1];
    set({ decisions: { ...decisions, [gate.id]: "approved" }, status: "streaming" });
  },

  reject: (reason) => {
    const { status, steps, decisions } = get();
    if (status !== "awaiting_approval") return;
    const gate = steps[steps.length - 1];
    set({
      decisions: { ...decisions, [gate.id]: "rejected" },
      rejectionReason: reason,
      status: "rejected",
    });
  },

  fail: (message) => {
    if (!isActive(get().status)) return;
    set({ steps: settle(get().steps, get().buffers), status: "failed", error: message });
  },

  reset: () => set(initial),

  selectStep: (id) => set({ selectedStepId: id }),
}));
