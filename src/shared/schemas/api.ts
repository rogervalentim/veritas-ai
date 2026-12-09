import { z } from "zod";
import {
  finalOutputStepSchema,
  hitlGateStepSchema,
  sessionSchema,
  thoughtStepSchema,
  toolCallStepSchema,
} from "./agent";

export const apiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.unknown().optional(),
  }),
});

export const runRequestSchema = z.object({ sessionId: z.string().min(1) });

export const decisionRequestSchema = z.object({
  sessionId: z.string().min(1),
  stepId: z.string().min(1),
  action: z.enum(["approve", "reject"]),
  modifiedPayload: z.record(z.string(), z.unknown()).optional(),
  reason: z.string().max(500).optional(),
});

export const sessionsQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(20),
  cursor: z.coerce.number().int().nonnegative().default(0),
});

export const sessionsPageSchema = z.object({
  items: z.array(sessionSchema),
  nextCursor: z.number().int().nullable(),
});

/** Events of the `/api/agent/run` SSE stream; `type` is the discriminant. */
export const agentEventSchema = z.discriminatedUnion("type", [
  // Text steps arrive empty and are filled by `token` events.
  z.object({ type: z.literal("step_start"), step: z.union([thoughtStepSchema, finalOutputStepSchema]) }),
  z.object({ type: z.literal("token"), stepId: z.string().min(1), delta: z.string() }),
  z.object({ type: z.literal("tool_request"), step: toolCallStepSchema }),
  z.object({ type: z.literal("hitl_required"), step: hitlGateStepSchema }),
  z.object({ type: z.literal("done"), status: z.enum(["completed", "rejected"]), reason: z.string().optional() }),
  z.object({ type: z.literal("error"), error: apiErrorSchema.shape.error }),
]);

export type ApiError = z.infer<typeof apiErrorSchema>;
export type DecisionRequest = z.infer<typeof decisionRequestSchema>;
export type SessionsPage = z.infer<typeof sessionsPageSchema>;
export type AgentEvent = z.infer<typeof agentEventSchema>;
