# Veritas AI Console

Console web para executar, observar e governar agentes de IA em fluxos de engenharia de produto (triagem de bugs, contratos de API, auditoria de requisitos). A interface mostra o raciocínio do agente etapa por etapa e pausa ações de escrita até que uma pessoa aprove (_Human-in-the-Loop_).

A especificação completa está em [`SPEC.md`](SPEC.md).

## Stack

- **Next.js 16** (App Router) + **TypeScript** strict
- **Tailwind CSS v4** + **shadcn/ui**, com design tokens baseados no Apple HIG
- **Zustand** para a máquina de estados da execução ativa
- **TanStack Query** para histórico de sessões e dados remotos
- **Zod** para os contratos compartilhados entre front-end e BFF
- **Jest** para testes

## Como rodar

Requer Node.js 20.9 ou superior.

```bash
npm install
npm run dev
```

Abra [http://localhost:3000/console](http://localhost:3000/console) e clique em **Executar** para rodar a sessão de demonstração.

| Script              | O que faz                         |
| ------------------- | --------------------------------- |
| `npm run dev`       | Servidor de desenvolvimento       |
| `npm run build`     | Build de produção                 |
| `npm start`         | Serve o build de produção         |
| `npm test`          | Testes (Jest)                     |
| `npm run typecheck` | Checagem de tipos                 |
| `npm run lint`      | ESLint                            |

## Rotas

| Rota       | Descrição                                               |
| ---------- | ------------------------------------------------------- |
| `/`        | Página inicial (provisória)                             |
| `/console` | Console split-view: sessões, timeline e inspetor técnico |

### BFF

| Endpoint                    | Descrição                                                                 |
| --------------------------- | ------------------------------------------------------------------------- |
| `POST /api/agent/run`       | Inicia a sessão `{ sessionId }` e devolve um stream SSE de eventos tipados |
| `POST /api/agent/decision`  | Aprova ou rejeita a etapa HITL pendente; a execução retoma ou encerra     |
| `GET /api/sessions`         | Histórico paginado (`?limit=&cursor=`)                                    |

Contratos Zod em `src/shared/schemas/api.ts`. Erros seguem `{ error: { code, message, details? } }`. Parar aborta o fetch, o que aborta `request.signal` e interrompe a geração no servidor.

## Estrutura

```
src/
├── app/                      # Rotas do App Router, layout raiz e providers
├── features/
│   └── agent-console/        # Store Zustand, mocks, hooks e componentes do console
└── shared/
    ├── components/ui/        # Primitivos shadcn/ui customizados
    ├── hooks/
    ├── lib/
    └── schemas/              # Contratos Zod (etapas e sessões do agente)
```

### Máquina de estados da execução

```
idle → streaming → awaiting_approval → streaming → completed
           │              └──────────→ rejected
           └──────────→ failed
```

Transições fora dessa ordem são ignoradas. A store é alimentada pelos eventos SSE (`receive`). Testes em `useAgentStore.test.ts`, `sse.test.ts` e `src/app/api/agent/agent.test.ts`.

## Atalhos

| Atalho             | Ação                                     |
| ------------------ | ---------------------------------------- |
| `⌘ Enter` / `Ctrl Enter` | Aprova a ação pendente do agente   |
| `Esc`              | Rejeita a ação pendente                  |

## Status

**Etapa 1 concluída:** layout split-view com dados mockados, máquina de estados e aprovação/rejeição de ações.

**Etapa 2 concluída:** BFF com Route Handlers, streaming SSE de etapas e tokens, decisões HITL no servidor e histórico via `GET /api/sessions`. O agente ainda é simulado (replay da sessão de demonstração).

Próximas etapas, conforme a `SPEC.md`:

- Edição do payload antes de aprovar
- Feedback por etapa e correções inline
- Página de analytics, página inicial e documentação com SSG
- Tema claro

## Convenções

- Commits no padrão [Conventional Commits](https://www.conventionalcommits.org/), em inglês.
- Regras de código, testes e API em [`.claude/rules/`](.claude/rules/).
- Diretrizes visuais em [`.claude/skills/apple-hig/`](.claude/skills/apple-hig/).
