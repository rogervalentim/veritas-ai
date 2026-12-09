import { apiErrorSchema, type DecisionRequest } from "@/shared/schemas/api";
import { ACTIVE_SESSION_ID } from "./mocks";
import { createSSEParser } from "./sse";
import { useAgentStore } from "./useAgentStore";

// Bridges the BFF and the store; kept outside React so keyboard shortcuts and buttons share one run.
let run: AbortController | null = null;
const store = () => useAgentStore.getState();
const json = { "Content-Type": "application/json" };

async function errorMessage(res: Response) {
  const body = apiErrorSchema.safeParse(await res.json().catch(() => null));
  return body.success ? body.data.error.message : `Erro HTTP ${res.status}`;
}

function abortWith(message: string) {
  run?.abort();
  store().fail(message);
}

/** Starts the demo run and feeds its SSE stream into the store until it ends or `stopRun` aborts it. */
export async function startRun() {
  const { status } = store();
  if (status === "streaming" || status === "awaiting_approval") return;
  const controller = (run = new AbortController());
  store().start();
  try {
    const res = await fetch("/api/agent/run", {
      method: "POST",
      headers: json,
      body: JSON.stringify({ sessionId: ACTIVE_SESSION_ID }),
      signal: controller.signal,
    });
    if (!res.ok || !res.body) return store().fail(await errorMessage(res));
    const parse = createSSEParser(store().receive, (frame) => console.warn("Evento SSE ignorado", frame));
    const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      parse(value);
    }
    // No-op after a `done` event; catches a stream the server closed mid-run.
    store().fail("A conexão com o agente terminou antes do fim da execução.");
  } catch {
    if (!controller.signal.aborted) store().fail("Não foi possível conectar ao agente.");
  }
}

/** Aborts the fetch, which aborts `request.signal` on the server and stops generation there. */
export function stopRun() {
  run?.abort();
  run = null;
  store().reset();
}

/** Applies the decision locally right away, then tells the server so the parked run resumes or ends. */
export async function decide(action: DecisionRequest["action"], reason?: string) {
  const { status, steps } = store();
  const gate = steps.at(-1);
  if (status !== "awaiting_approval" || gate?.kind !== "HITL_GATE") return;
  if (action === "approve") store().approve();
  else store().reject(reason ?? "");

  const body: DecisionRequest = { sessionId: ACTIVE_SESSION_ID, stepId: gate.id, action, reason };
  try {
    const res = await fetch("/api/agent/decision", { method: "POST", headers: json, body: JSON.stringify(body) });
    if (!res.ok) abortWith(await errorMessage(res));
  } catch {
    abortWith("Não foi possível enviar a decisão ao agente.");
  }
}
