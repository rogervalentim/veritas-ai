import { MOCK_RUN } from "@/features/agent-console/mocks";
import type { AgentEvent } from "@/shared/schemas/api";
import { runMockAgent } from "./_lib/mockAgent";
import { POST as decision } from "./decision/route";
import { POST as run } from "./run/route";

const fast = { stepMs: 0, tokenMs: 0 };
const gateId = MOCK_RUN.find((s) => s.kind === "HITL_GATE")!.id;
const post = (body: unknown) =>
  new Request("http://test/api", { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body) });

async function playUntilGate(it: AsyncGenerator<AgentEvent>) {
  const seen: AgentEvent[] = [];
  for (;;) {
    const { value } = await it.next();
    seen.push(value as AgentEvent);
    if (value?.type === "hitl_required") return seen;
  }
}

async function rest(it: AsyncGenerator<AgentEvent>) {
  const seen: AgentEvent[] = [];
  for await (const e of it) seen.push(e);
  return seen;
}

describe("mock agent + decision endpoint", () => {
  it("streams text as tokens and resumes after approval", async () => {
    const it = runMockAgent("ses_a", new AbortController().signal, fast);
    const before = await playUntilGate(it);
    const thought = MOCK_RUN[0];
    const streamed = before.filter((e) => e.type === "token" && e.stepId === thought.id);
    expect(streamed.map((e) => (e.type === "token" ? e.delta : "")).join("")).toBe(
      thought.kind === "THOUGHT" ? thought.text : "",
    );

    const pending = it.next(); // parks at the gate
    const res = await decision(post({ sessionId: "ses_a", stepId: gateId, action: "approve" }));
    expect(res.status).toBe(204);
    const after = [(await pending).value as AgentEvent, ...(await rest(it))];
    expect(after.at(-1)).toEqual({ type: "done", status: "completed" });
  });

  it("ends with done/rejected when the gate is rejected", async () => {
    const it = runMockAgent("ses_b", new AbortController().signal, fast);
    await playUntilGate(it);
    const pending = it.next();
    await decision(post({ sessionId: "ses_b", stepId: gateId, action: "reject", reason: "repo errado" }));
    expect((await pending).value).toEqual({ type: "done", status: "rejected", reason: "repo errado" });
    expect(await it.next()).toEqual({ done: true, value: undefined });
  });

  it("stops at once when the signal aborts, even while parked at a gate", async () => {
    const ac = new AbortController();
    const it = runMockAgent("ses_c", ac.signal, fast);
    await playUntilGate(it);
    const pending = it.next();
    ac.abort();
    await expect(pending).rejects.toBeDefined();
    const res = await decision(post({ sessionId: "ses_c", stepId: gateId, action: "approve" }));
    expect(res.status).toBe(404); // gate released on abort
  });

  it("validates decision payloads with the standard error shape", async () => {
    const bad = await decision(post("{oops"));
    expect(bad.status).toBe(400);
    expect(await bad.json()).toMatchObject({ error: { code: "invalid_json" } });

    const invalid = await decision(post({ sessionId: "x", stepId: "y", action: "maybe" }));
    expect(invalid.status).toBe(422);
    expect(await invalid.json()).toMatchObject({ error: { code: "validation_failed", details: expect.any(Array) } });

    const missing = await decision(post({ sessionId: "x", stepId: "y", action: "approve" }));
    expect(missing.status).toBe(404);
  });

  it("run returns an SSE stream for the demo session and 404 for others", async () => {
    expect((await run(post({ sessionId: "nope" }))).status).toBe(404);
    const ac = new AbortController();
    const req = new Request("http://test/api/agent/run", {
      method: "POST",
      body: JSON.stringify({ sessionId: "ses_7f3a" }),
      signal: ac.signal,
    });
    const res = await run(req);
    expect(res.headers.get("Content-Type")).toMatch(/text\/event-stream/);
    const reader = res.body!.getReader();
    const first = new TextDecoder().decode((await reader.read()).value);
    expect(first).toMatch(/^event: step_start\ndata: /);
    await reader.cancel();
  });
});
