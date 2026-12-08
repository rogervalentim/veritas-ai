# SPEC.md — Veritas AI (Agent Observability & Human-in-the-Loop Console)

## 1. Visão Geral do Produto

O **Veritas AI** é um console web para execução, observabilidade e governança de agentes de IA em fluxos de engenharia de produto (ex.: triagem técnica de bugs, geração de contratos de API e auditoria de requisitos). Diferente de chatbots tradicionais, a interface expõe o raciocínio do agente em tempo real e pausa ações críticas para aprovação humana (**Human-in-the-Loop**).

## 2. Stack Tecnológica

- **Framework:** Next.js 16 (App Router) com SSR/SSG para páginas institucionais/documentação (SEO) e Client Components para o console interativo.
- **Linguagem:** TypeScript (strict mode).
- **Estilização & UI:** Tailwind CSS v4 + shadcn/ui (customizado via skill `ui-craft`).
- **Gerenciamento de Estado:**
  - `Zustand`: Máquina de estados da execução ativa do agente, fila de aprovação HITL, painel de inspeção JSON e controle de abortar stream.
  - `TanStack Query`: Cache, paginação e revalidação do histórico de sessões, métricas de latência e dataset de feedback.
- **Tempo Real & BFF:** Next.js Route Handlers (`/api/agent/*`) atuando como BFF com validação **Zod**, Server-Sent Events (SSE) para streaming de tokens/etapas e WebSocket mock/local para telemetria ao vivo.
- **Testes:** Jest + React Testing Library.

## 3. Requisitos Funcionais (Core Features)

### 3.1. Console de Execução & Timeline de Raciocínio (Transparência)

- Split-view de 3 colunas redimensionáveis (desktop) e abas acessíveis (mobile):
  1. **Coluna Esquerda (240px):** Histórico de sessões, filtros por status (`running`, `awaiting_approval`, `completed`, `rejected`) e seletor de agente.
  2. **Coluna Central (Fluida):** Timeline cronológica de execução exibindo blocos estruturados:
     - `THOUGHT`: Raciocínio intermediário colapsável.
     - `TOOL_CALL`: Nome da ferramenta, parâmetros de entrada e duração em `ms`.
     - `HITL_GATE`: Bloco de interrupção exigindo decisão humana.
     - `FINAL_OUTPUT`: Resposta estruturada em Markdown com indicador de confiança (`0–100%`).
  3. **Coluna Direita (340px):** Inspetor técnico (Payload JSON bruto, contagem de tokens input/output, custo estimado e latência por etapa).

### 3.2. Fluxo Human-in-the-Loop (Controle)

- Sempre que o agente tentar executar uma ação de escrita (ex.: `create_github_issue`, `update_openapi_spec`), o stream entra no estado `awaiting_approval`.
- O usuário pode:
  - **Aprovar (`Enter` / `Cmd+Enter`):** Libera a execução da ferramenta e retoma o stream.
  - **Editar Payload:** Altera os argumentos JSON diretamente no card antes de aprovar.
  - **Rejeitar (`Esc`):** Cancela a chamada da ferramenta e envia o motivo de volta ao contexto do agente para replanejamento.

### 3.3. Sistema de Feedback & Curadoria (Avaliação)

- Avaliação granular por etapa (não apenas no final da conversa):
  - Botões de aprovação/reprovação (`+1` / `-1`).
  - Modal/Popover de taxonomia de erro ao reprovar: `Alucinação`, `Contexto Incompleto`, `Formato Inválido`, `Ação Indevida`.
  - **Edição Inline (Golden Correction):** O usuário pode editar o texto gerado pelo agente e clicar em _"Salvar como Correção"_, registrando o par `(input, output_corrigido)` no histórico de curadoria.

### 3.4. Dashboard de Telemetria & SEO

- Página inicial (`/`) e documentação (`/docs`) renderizadas estaticamente (SSG) com metadados OpenGraph, JSON-LD e pontuação 100 em SEO/Acessibilidade no Lighthouse.
- Rota `/analytics` exibindo taxa de aprovação HITL, latência média (P50/P95) e distribuição de falhas reportadas.

## 4. Contratos de API (BFF)

- `POST /api/agent/run`: Inicia sessão e retorna stream SSE (`text/event-stream`) com eventos tipados (`step_start`, `token`, `tool_request`, `hitl_required`, `done`, `error`).
- `POST /api/agent/decision`: Recebe `{ sessionId, stepId, action: 'approve' | 'reject', modifiedPayload?, reason? }`.
- `POST /api/feedback`: Salva avaliação, tags de falha e correção inline validados via Zod.
- `GET /api/sessions`: Lista histórico paginado para o TanStack Query.

## 5. Acessibilidade e Performance

- Uso de `aria-live="polite"` para anunciar mudanças de status do agente sem inundar leitores de tela a cada token.
- Atalhos de teclado documentados (`Cmd+K` command palette, `J/K` navegar etapas, `Cmd+Enter` aprovar HITL).
- Zero re-renderização da árvore inteira durante streaming: apenas o nó de texto ativo subscreve ao buffer de chunks.
