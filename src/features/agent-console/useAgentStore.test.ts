import { useAgentStore } from "./useAgentStore";
import type { AgentEvent } from "@/shared/schemas/api";

const base = {
  startedAt: "2026-12-08T12:00:00.000Z",
  latencyMs: 10,
  tokens: { input: 1, output: 1 },
  costUsd: 0,
};
const thought: AgentEvent = { type: "step_start", step: { ...base, id: "s1", kind: "THOUGHT", text: "" } };
const gate: AgentEvent = {
  type: "hitl_required",
  step: { ...base, id: "s2", kind: "HITL_GATE", tool: "create_github_issue", payload: { title: "x" }, reason: "write" },
};
const final: AgentEvent = {
  type: "step_start",
  step: { ...base, id: "s3", kind: "FINAL_OUTPUT", markdown: "", confidence: 90 },
};
const completed: AgentEvent = { type: "done", status: "completed" };

const store = () => useAgentStore.getState();
const feed = (...events: AgentEvent[]) => events.forEach((e) => store().receive(e));

beforeEach(() => store().reset());

describe("useAgentStore state machine", () => {
  it("idle -> streaming on start", () => {
    store().start();
    expect(store().status).toBe("streaming");
    expect(store().steps).toEqual([]);
  });

  it("streaming -> completed on done, with streamed text settled into the step", () => {
    store().start();
    feed(thought, { type: "token", stepId: "s1", delta: "pla" }, { type: "token", stepId: "s1", delta: "n" });
    expect(store().buffers.s1).toBe("plan");
    expect(store().steps[0]).toMatchObject({ text: "" }); // tokens don't touch steps
    feed(final, completed);
    expect(store().status).toBe("completed");
    expect(store().steps.map((s) => s.id)).toEqual(["s1", "s3"]);
    expect(store().steps[0]).toMatchObject({ text: "plan" });
    expect(store().selectedStepId).toBe("s3");
  });

  it("streaming -> awaiting_approval on a HITL gate, then approve resumes", () => {
    store().start();
    feed(thought, gate);
    expect(store().status).toBe("awaiting_approval");

    feed(final); // ignored while awaiting approval
    expect(store().steps).toHaveLength(2);

    store().approve();
    expect(store().status).toBe("streaming");
    expect(store().decisions).toEqual({ s2: "approved" });
    feed(final, completed);
    expect(store().status).toBe("completed");
  });

  it("awaiting_approval -> rejected keeps the reason and ignores the late done event", () => {
    store().start();
    feed(gate);
    store().reject("wrong repo");
    feed({ type: "done", status: "rejected", reason: "wrong repo" });
    expect(store().status).toBe("rejected");
    expect(store().rejectionReason).toBe("wrong repo");
    expect(store().decisions).toEqual({ s2: "rejected" });
  });

  it("streaming -> failed on an error event or a client-side failure", () => {
    store().start();
    feed({ type: "error", error: { code: "internal_error", message: "boom" } });
    expect(store().status).toBe("failed");
    expect(store().error).toBe("boom");

    store().start();
    feed(gate);
    store().fail("offline");
    expect(store().status).toBe("failed");
    store().fail("ignored once terminal");
    expect(store().error).toBe("offline");
  });

  it("ignores invalid transitions", () => {
    store().approve();
    store().reject("x");
    feed(thought);
    expect(store().status).toBe("idle");

    store().start();
    feed(thought);
    store().start(); // cannot restart mid-run
    expect(store().steps).toHaveLength(1);
  });

  it("can restart after a terminal state and reset to idle", () => {
    store().start();
    feed(completed);
    store().start();
    expect(store().status).toBe("streaming");
    store().reset();
    expect(store().status).toBe("idle");
  });
});
