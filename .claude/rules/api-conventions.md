# Convenções de API e BFF

- Todos os payloads de entrada e saída nos Route Handlers (`src/app/api/**`) devem ser validados com schemas Zod definidos em `src/shared/schemas/`.
- Erros de API devem retornar formato padronizado: `{ error: { code: string, message: string, details?: unknown } }` com status HTTP adequado (`400`, `404`, `422`, `500`).
- O endpoint `/api/agent/run` deve suportar `request.signal` (`AbortSignal`) para encerrar imediatamente a geração no servidor quando o usuário clicar em "Parar".
