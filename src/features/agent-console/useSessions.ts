import { useQuery } from "@tanstack/react-query";
import { sessionsPageSchema } from "@/shared/schemas/api";

// shortcut: loads only the first page (max 50); switch to useInfiniteQuery on nextCursor once the history outgrows it
export function useSessions() {
  return useQuery({
    queryKey: ["sessions"],
    queryFn: async () => {
      const res = await fetch("/api/sessions?limit=50");
      if (!res.ok) throw new Error(`GET /api/sessions falhou (${res.status})`);
      return sessionsPageSchema.parse(await res.json()).items;
    },
  });
}
