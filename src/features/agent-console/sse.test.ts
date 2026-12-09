import { createSSEParser } from "./sse";
import type { AgentEvent } from "@/shared/schemas/api";

const token = (delta: string): AgentEvent => ({ type: "token", stepId: "s1", delta });
const frame = (e: AgentEvent) => `event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`;

function setup() {
  const events: AgentEvent[] = [];
  const invalid: string[] = [];
  const push = createSSEParser((e) => events.push(e), (f) => invalid.push(f));
  return { events, invalid, push };
}

describe("createSSEParser", () => {
  it("reassembles frames split at arbitrary points", () => {
    const { events, push } = setup();
    const raw = frame(token("olá ")) + frame(token("mundo"));
    for (const ch of raw) push(ch);
    expect(events).toEqual([token("olá "), token("mundo")]);
  });

  it("handles several frames in one chunk, CRLF and multi-line data", () => {
    const { events, push } = setup();
    push(frame(token("a")) + `data: {"type":"token",\r\ndata: "stepId":"s1","delta":"b"}\r\n\r\n`);
    expect(events).toEqual([token("a"), token("b")]);
  });

  it("waits for the blank line before emitting", () => {
    const { events, push } = setup();
    push(frame(token("a")).slice(0, -1));
    expect(events).toEqual([]);
    push("\n");
    expect(events).toHaveLength(1);
  });

  it("skips malformed JSON and off-contract events, then keeps going", () => {
    const { events, invalid, push } = setup();
    push("data: {not json\n\n");
    push(`data: ${JSON.stringify({ type: "token", stepId: "" })}\n\n`);
    push(`data: ${JSON.stringify({ type: "unknown" })}\n\n`);
    push(": keep-alive\n\n");
    push(frame(token("ok")));
    expect(invalid).toHaveLength(3);
    expect(events).toEqual([token("ok")]);
  });
});
