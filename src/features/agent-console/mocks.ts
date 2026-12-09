import { z } from "zod";
import { sessionSchema, stepSchema } from "@/shared/schemas/agent";

/** The session the demo run belongs to. */
export const ACTIVE_SESSION_ID = "ses_7f3a";

// Parsed at load so mock data is held to the same contract the BFF will use.
export const MOCK_RUN = z.array(stepSchema).parse([
  {
    id: "stp_01",
    kind: "THOUGHT",
    startedAt: "2026-12-08T14:02:11.120Z",
    latencyMs: 412,
    tokens: { input: 1840, output: 96 },
    costUsd: 0.0061,
    text: "O relato diz que o checkout expira depois da etapa de pagamento. Antes de supor uma causa, vou ler os logs do payment-service das últimas 24 horas.",
  },
  {
    id: "stp_02",
    kind: "TOOL_CALL",
    startedAt: "2026-12-08T14:02:11.540Z",
    latencyMs: 1287,
    tokens: { input: 212, output: 0 },
    costUsd: 0.0006,
    tool: "search_logs",
    input: { service: "payment-service", level: "error", since: "24h", query: "timeout" },
    output: {
      matches: 318,
      top: "UpstreamTimeout: POST /v2/charges exceeded 5000ms (pool exhausted: 50/50)",
    },
  },
  {
    id: "stp_03",
    kind: "TOOL_CALL",
    startedAt: "2026-12-08T14:02:12.840Z",
    latencyMs: 96,
    tokens: { input: 64, output: 0 },
    costUsd: 0.0002,
    tool: "read_file",
    input: { path: "services/payment/src/db/pool.ts", lines: "1-40" },
    output: { excerpt: "export const pool = new Pool({ max: 50, idleTimeoutMillis: 0 });" },
  },
  {
    id: "stp_04",
    kind: "THOUGHT",
    startedAt: "2026-12-08T14:02:12.950Z",
    latencyMs: 655,
    tokens: { input: 2410, output: 151 },
    costUsd: 0.0084,
    text: "idleTimeoutMillis: 0 faz com que conexões ociosas nunca sejam liberadas. Sob carga, o pool de 50 conexões enche e novas cobranças esperam até o timeout de 5s. Isso bate com o padrão dos logs. Vou abrir uma issue com as evidências.",
  },
  {
    id: "stp_05",
    kind: "HITL_GATE",
    startedAt: "2026-12-08T14:02:13.620Z",
    latencyMs: 38,
    tokens: { input: 0, output: 214 },
    costUsd: 0.0019,
    tool: "create_github_issue",
    reason: "Ação de escrita no repositório acme/payments",
    payload: {
      repo: "acme/payments",
      title: "Timeouts no checkout: pool do banco nunca libera conexões ociosas",
      labels: ["bug", "p1", "payment-service"],
      body: "318 erros UpstreamTimeout em 24h. pool.ts define idleTimeoutMillis: 0, então o pool de 50 conexões satura sob carga. Correção proposta: idleTimeoutMillis: 10000.",
    },
  },
  {
    id: "stp_06",
    kind: "FINAL_OUTPUT",
    startedAt: "2026-12-08T14:02:14.010Z",
    latencyMs: 890,
    tokens: { input: 2880, output: 342 },
    costUsd: 0.0112,
    confidence: 87,
    markdown:
      "## Causa raiz\nO pool do banco do payment-service (`max: 50`) nunca libera conexões ociosas porque `idleTimeoutMillis` é `0`.\n\n## Evidências\n- 318 erros `UpstreamTimeout` nas últimas 24h\n- Todos os erros reportam `pool exhausted: 50/50`\n\n## Próximo passo\nDefinir `idleTimeoutMillis: 10000` e criar um alerta de saturação do pool.",
  },
]);

export const MOCK_SESSIONS = z.array(sessionSchema).parse([
  { id: "ses_7f3a", title: "Timeout no checkout após pagamento", agent: "Triagem de Bugs", status: "running", startedAt: "2026-12-08T14:02:11.000Z", stepCount: 6 },
  { id: "ses_7e91", title: "Contrato da Orders API v3", agent: "Contratos de API", status: "awaiting_approval", startedAt: "2026-12-08T13:40:02.000Z", stepCount: 9 },
  { id: "ses_7d10", title: "Requisitos do fluxo de reembolso", agent: "Auditoria de Requisitos", status: "completed", startedAt: "2026-12-08T11:15:47.000Z", stepCount: 14 },
  { id: "ses_7c44", title: "Regressão no rate-limit do login", agent: "Triagem de Bugs", status: "completed", startedAt: "2026-12-07T18:22:30.000Z", stepCount: 7 },
  { id: "ses_7b02", title: "Schema do webhook de estoque", agent: "Contratos de API", status: "rejected", startedAt: "2026-12-07T16:05:12.000Z", stepCount: 5 },
  { id: "ses_7a88", title: "Relevância da busca", agent: "Triagem de Bugs", status: "completed", startedAt: "2026-12-07T09:48:55.000Z", stepCount: 11 },
]);
