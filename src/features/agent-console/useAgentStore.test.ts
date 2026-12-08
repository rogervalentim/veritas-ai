import { useAgentStore } from "./useAgentStore";
import type { Step } from "@/shared/schemas/agent";

const base = {
  startedAt: "2026-12-08T12:00:00.000Z",
  latencyMs: 10,
  tokens: { input: 1, output: 1 },
  costUsd: 0,
};
const thought: Step = { ...base, id: "s1", kind: "THOUGHT", text: "plan" };
const gate: Step = {
  ...base,
  id: "s2",
  kind: "HITL_GATE",
  tool: "create_github_issue",
  payload: { title: "x" },
  reason: "write action",
};
const final: Step = { ...base, id: "s3", kind: "FINAL_OUTPUT", markdown: "done", confidence: 90 };

const store = () => useAgentStore.getState();

beforeEach(() => store().reset());

describe("useAgentStore state machine", () => {
  it("idle -> streaming on start", () => {
    store().start([thought, final]);
    expect(store().status).toBe("streaming");
    expect(store().steps).toEqual([]);
  });

  it("streaming -> completed after the last step", () => {
    store().start([thought, final]);
    store().advance();
    expect(store().status).toBe("streaming");
    store().advance();
    expect(store().status).toBe("completed");
    expect(store().steps.map((s) => s.id)).toEqual(["s1", "s3"]);
    expect(store().selectedStepId).toBe("s3");
  });

  it("streaming -> awaiting_approval on a HITL gate, then approve resumes", () => {
    store().start([thought, gate, final]);
    store().advance();
    store().advance();
    expect(store().status).toBe("awaiting_approval");

    store().advance(); // blocked while awaiting approval
    expect(store().steps).toHaveLength(2);

    store().approve();
    expect(store().status).toBe("streaming");
    expect(store().decisions).toEqual({ s2: "approved" });
    store().advance();
    expect(store().status).toBe("completed");
  });

  it("approving a gate that is the last step completes the run", () => {
    store().start([gate]);
    store().advance();
    store().approve();
    expect(store().status).toBe("completed");
  });

  it("awaiting_approval -> rejected keeps the reason", () => {
    store().start([gate, final]);
    store().advance();
    store().reject("wrong repo");
    expect(store().status).toBe("rejected");
    expect(store().rejectionReason).toBe("wrong repo");
    expect(store().decisions).toEqual({ s2: "rejected" });
  });

  it("ignores invalid transitions", () => {
    store().approve();
    store().reject("x");
    store().advance();
    expect(store().status).toBe("idle");

    store().start([thought, final]);
    store().start([final]); // cannot restart mid-run
    expect(store().script).toHaveLength(2);
  });

  it("can restart after a terminal state and reset to idle", () => {
    store().start([thought]);
    store().advance();
    expect(store().status).toBe("completed");
    store().start([thought, final]);
    expect(store().status).toBe("streaming");
    store().reset();
    expect(store().status).toBe("idle");
  });
});
