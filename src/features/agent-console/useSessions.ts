import { useQuery } from "@tanstack/react-query";
import { MOCK_SESSIONS } from "./mocks";

/** The session the mock run belongs to. */
export const ACTIVE_SESSION_ID = "ses_7f3a";

// shortcut: resolves mock data; switch queryFn to GET /api/sessions when the BFF lands
export function useSessions() {
  return useQuery({ queryKey: ["sessions"], queryFn: async () => MOCK_SESSIONS });
}
