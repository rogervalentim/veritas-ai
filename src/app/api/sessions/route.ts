import { MOCK_SESSIONS } from "@/features/agent-console/mocks";
import { sessionsQuerySchema, type SessionsPage } from "@/shared/schemas/api";
import { apiError } from "../_lib/http";

export function GET(request: Request) {
  const query = sessionsQuerySchema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!query.success) {
    return apiError(400, "invalid_query", "Parâmetros de paginação inválidos.", query.error.issues);
  }
  const { limit, cursor } = query.data;
  const end = cursor + limit;
  return Response.json({
    items: MOCK_SESSIONS.slice(cursor, end),
    nextCursor: end < MOCK_SESSIONS.length ? end : null,
  } satisfies SessionsPage);
}
