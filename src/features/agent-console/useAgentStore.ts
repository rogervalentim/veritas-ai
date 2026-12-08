import { create } from "zustand";
import type { Step } from "@/shared/schemas/agent";

export type RunStatus =
  | "idle"
  | "streaming"
  | "awaiting_approval"
  | "completed"
  | "rejected";

export type GateDecision = "approved" | "rejected";

interface AgentState {
  status: RunStatus;
  /** Full planned run; steps are revealed one at a time by `advance`. */
  script: Step[];
  steps: Step[];
  decisions: Record<string, GateDecision>;
  rejectionReason: string | null;
  selectedStepId: string | null;
  start: (script: Step[]) => void;
  advance: () => void;
  approve: () => void;
  reject: (reason: string) => void;
  reset: () => void;
  selectStep: (id: string) => void;
}

const initial = {
  status: "idle" as RunStatus,
  script: [] as Step[],
  steps: [] as Step[],
  decisions: {} as Record<string, GateDecision>,
  rejectionReason: null,
  selectedStepId: null,
};

// Invalid transitions are no-ops so stray keyboard shortcuts or timer ticks can't corrupt the run.
export const useAgentStore = create<AgentState>()((set, get) => ({
  ...initial,

  start: (script) => {
    if (get().status === "streaming" || get().status === "awaiting_approval") return;
    set({ ...initial, script, status: script.length ? "streaming" : "completed" });
  },

  advance: () => {
    const { status, script, steps } = get();
    if (status !== "streaming") return;
    const next = script[steps.length];
    if (!next) return set({ status: "completed" });
    const isLast = steps.length + 1 === script.length;
    set({
      steps: [...steps, next],
      selectedStepId: next.id,
      status:
        next.kind === "HITL_GATE" ? "awaiting_approval" : isLast ? "completed" : "streaming",
    });
  },

  approve: () => {
    const { status, steps, script, decisions } = get();
    if (status !== "awaiting_approval") return;
    const gate = steps[steps.length - 1];
    set({
      decisions: { ...decisions, [gate.id]: "approved" },
      status: steps.length === script.length ? "completed" : "streaming",
    });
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

  reset: () => set(initial),

  selectStep: (id) => set({ selectedStepId: id }),
}));
