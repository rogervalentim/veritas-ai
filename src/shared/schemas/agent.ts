import { z } from "zod";

const stepBase = {
  id: z.string().min(1),
  startedAt: z.iso.datetime(),
  latencyMs: z.number().int().nonnegative(),
  tokens: z.object({
    input: z.number().int().nonnegative(),
    output: z.number().int().nonnegative(),
  }),
  costUsd: z.number().nonnegative(),
};

const jsonObject = z.record(z.string(), z.unknown());

export const thoughtStepSchema = z.object({
  ...stepBase,
  kind: z.literal("THOUGHT"),
  text: z.string(),
});

export const toolCallStepSchema = z.object({
  ...stepBase,
  kind: z.literal("TOOL_CALL"),
  tool: z.string().min(1),
  input: jsonObject,
  output: z.unknown(),
});

export const hitlGateStepSchema = z.object({
  ...stepBase,
  kind: z.literal("HITL_GATE"),
  tool: z.string().min(1),
  payload: jsonObject,
  reason: z.string(),
});

export const finalOutputStepSchema = z.object({
  ...stepBase,
  kind: z.literal("FINAL_OUTPUT"),
  markdown: z.string(),
  confidence: z.number().min(0).max(100),
});

export const stepSchema = z.discriminatedUnion("kind", [
  thoughtStepSchema,
  toolCallStepSchema,
  hitlGateStepSchema,
  finalOutputStepSchema,
]);

export const sessionStatusSchema = z.enum([
  "running",
  "awaiting_approval",
  "completed",
  "rejected",
]);

export const sessionSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  agent: z.string().min(1),
  status: sessionStatusSchema,
  startedAt: z.iso.datetime(),
  stepCount: z.number().int().nonnegative(),
});

export type Step = z.infer<typeof stepSchema>;
export type StepKind = Step["kind"];
export type SessionStatus = z.infer<typeof sessionStatusSchema>;
export type Session = z.infer<typeof sessionSchema>;
