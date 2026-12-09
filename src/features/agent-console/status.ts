import type { SessionStatus } from "@/shared/schemas/agent";
import type { RunStatus } from "./useAgentStore";

interface StatusMeta {
  label: string;
  /** Background utility for status dots. */
  dot: string;
  /** Text utility for status labels. */
  text: string;
}

export const SESSION_STATUS: Record<SessionStatus, StatusMeta> = {
  running: { label: "Em execução", dot: "bg-apple-blue", text: "text-apple-blue" },
  awaiting_approval: { label: "Aguardando aprovação", dot: "bg-apple-orange", text: "text-apple-orange" },
  completed: { label: "Concluída", dot: "bg-apple-green", text: "text-apple-green" },
  rejected: { label: "Rejeitada", dot: "bg-apple-red", text: "text-apple-red" },
};

export const RUN_STATUS: Record<RunStatus, StatusMeta> = {
  idle: { label: "Pronto", dot: "bg-label-tertiary", text: "text-label-secondary" },
  streaming: { label: "Executando", dot: SESSION_STATUS.running.dot, text: SESSION_STATUS.running.text },
  awaiting_approval: SESSION_STATUS.awaiting_approval,
  completed: SESSION_STATUS.completed,
  rejected: SESSION_STATUS.rejected,
  failed: { label: "Falhou", dot: "bg-apple-red", text: "text-apple-red" },
};

/** Live run status projected onto the session list; idle keeps the stored status. */
export const runToSessionStatus: Partial<Record<RunStatus, SessionStatus>> = {
  streaming: "running",
  awaiting_approval: "awaiting_approval",
  completed: "completed",
  rejected: "rejected",
};
