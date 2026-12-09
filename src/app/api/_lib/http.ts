import type { z } from "zod";
import type { ApiError } from "@/shared/schemas/api";

export function apiError(status: number, code: string, message: string, details?: unknown) {
  return Response.json({ error: { code, message, details } } satisfies ApiError, { status });
}

/** Parses and validates a JSON body; returns the error response to send when it fails. */
export async function parseJson<T>(request: Request, schema: z.ZodType<T>): Promise<T | Response> {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return apiError(400, "invalid_json", "O corpo da requisição não é um JSON válido.");
  }
  const parsed = schema.safeParse(json);
  return parsed.success
    ? parsed.data
    : apiError(422, "validation_failed", "O payload não segue o contrato.", parsed.error.issues);
}
