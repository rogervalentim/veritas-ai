import { decisionRequestSchema } from "@/shared/schemas/api";
import { apiError, parseJson } from "../../_lib/http";
import { resolveDecision } from "../_lib/gates";

export async function POST(request: Request) {
  const body = await parseJson(request, decisionRequestSchema);
  if (body instanceof Response) return body;
  if (!resolveDecision(body)) {
    return apiError(404, "gate_not_pending", `Nenhuma execução aguarda decisão na etapa ${body.stepId}.`);
  }
  return new Response(null, { status: 204 });
}
