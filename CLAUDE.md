# CLAUDE.md — Veritas AI Console

## Papel e Contexto

Você está desenvolvendo o **Veritas AI**, um console de observabilidade e controle de agentes de IA construído com Next.js App Router, TypeScript, Tailwind CSS v4, shadcn/ui, Zustand e TanStack Query.

## Regras Críticas de Design (Apple HIG)

- **SEMPRE carregue e siga `.claude/skills/apple-hig/SKILL.md` e `.claude/skills/apple-hig/design-tokens.md` antes de criar ou editar qualquer componente visual, página ou estilo.**
- Siga a estética de aplicativos nativos profissionais da Apple (Xcode / Instruments / System Settings): clareza, materiais translúcidos, cores semânticas do sistema Apple e tipografia SF Pro / SF Mono.

## Arquitetura de Diretórios

- `src/app/` — Rotas Next.js App Router (`(marketing)/page.tsx` com SSG, `console/page.tsx`, `analytics/page.tsx`, `api/` para BFF).
- `src/features/agent-console/` — Timeline de execução, cards de etapa, parser SSE/WebSocket e store Zustand (`useAgentStore.ts`).
- `src/features/hitl/` — Gate de aprovação, editor JSON inline e atalhos de teclado.
- `src/features/feedback/` — Avaliação por etapa, tags de erro e fluxo de correção inline.
- `src/shared/components/ui/` — Primitivos shadcn/ui customizados conforme `design-tokens.md`.
- `src/shared/schemas/` — Contratos Zod compartilhados entre front-end e BFF.

## Convenções de Código e Git

- Use **TypeScript estrito** (`noImplicitAny`, sem `as any`).
- Prefira componentes funcionais pequenos e composição explícita.
- **Commits:** Siga **Conventional Commits** em inglês (`feat:`, `fix:`, `refactor:`, `test:`, `docs:`).
- **Autoria:** NUNCA adicione trailers `Co-Authored-By` ou mencione ferramentas de IA nas mensagens de commit. Todos os commits pertencem exclusivamente ao autor configurado no Git local (`Roger Valentim`).
