import { ACTIVE_SESSION_ID } from "@/features/agent-console/mocks";
import { runRequestSchema, type AgentEvent } from "@/shared/schemas/api";
import { apiError, parseJson } from "../../_lib/http";
import { runMockAgent } from "../_lib/mockAgent";

const encoder = new TextEncoder();
const frame = (event: AgentEvent) =>
  encoder.encode(`event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`);

export async function POST(request: Request) {
  const body = await parseJson(request, runRequestSchema);
  if (body instanceof Response) return body;
  if (body.sessionId !== ACTIVE_SESSION_ID) {
    return apiError(404, "session_not_found", `Sessão ${body.sessionId} não encontrada.`);
  }

  // Stops generation when the client aborts the fetch (Parar), disconnects, or cancels the stream.
  const cancelled = new AbortController();
  const signal = AbortSignal.any([request.signal, cancelled.signal]);

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const event of runMockAgent(body.sessionId, signal)) controller.enqueue(frame(event));
        controller.close();
      } catch (err) {
        if (signal.aborted) return;
        console.error("agent run failed", err);
        controller.enqueue(
          frame({ type: "error", error: { code: "internal_error", message: "Falha na execução do agente." } }),
        );
        controller.close();
      }
    },
    cancel() {
      cancelled.abort();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
