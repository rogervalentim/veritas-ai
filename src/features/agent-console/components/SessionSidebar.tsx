"use client";

import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { SegmentedControl, type SegmentedOption } from "@/shared/components/ui/segmented-control";
import { cn } from "@/shared/lib/utils";
import type { Session, SessionStatus } from "@/shared/schemas/agent";
import { formatDayTime } from "../format";
import { SESSION_STATUS, runToSessionStatus } from "../status";
import { useAgentStore } from "../useAgentStore";
import { ACTIVE_SESSION_ID } from "../mocks";
import { useSessions } from "../useSessions";

type StatusFilter = "all" | SessionStatus;
const ALL_AGENTS = "all";
const STATUSES = Object.keys(SESSION_STATUS) as SessionStatus[];

export function SessionSidebar() {
  const { data: stored = [], isPending, isError } = useSessions();
  const runStatus = useAgentStore((s) => s.status);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [agent, setAgent] = useState(ALL_AGENTS);

  const sessions = useMemo<Session[]>(() => {
    const live = runToSessionStatus[runStatus];
    return live
      ? stored.map((s) => (s.id === ACTIVE_SESSION_ID ? { ...s, status: live } : s))
      : stored;
  }, [stored, runStatus]);

  const agents = useMemo(() => [...new Set(stored.map((s) => s.agent))], [stored]);
  const byAgent = agent === ALL_AGENTS ? sessions : sessions.filter((s) => s.agent === agent);
  const visible =
    statusFilter === "all" ? byAgent : byAgent.filter((s) => s.status === statusFilter);

  const filterOptions: SegmentedOption<StatusFilter>[] = [
    { value: "all", label: "Todas" },
    ...STATUSES.map((status) => {
      const count = byAgent.filter((s) => s.status === status).length;
      return {
        value: status,
        ariaLabel: `${SESSION_STATUS[status].label} (${count})`,
        label: (
          <span className="flex items-center gap-1">
            <span aria-hidden className={cn("size-1.5 rounded-full", SESSION_STATUS[status].dot)} />
            <span className="metric">{count}</span>
          </span>
        ),
      };
    }),
  ];

  return (
    <nav
      aria-label="Histórico de sessões"
      className="flex h-full flex-col bg-sidebar/75 backdrop-blur-xl"
    >
      <div className="space-y-2.5 border-b border-separator p-3">
        <div className="relative">
          <label htmlFor="agent-select" className="sr-only">
            Agente
          </label>
          <select
            id="agent-select"
            value={agent}
            onChange={(e) => setAgent(e.target.value)}
            className="h-7 w-full appearance-none rounded-control border border-separator bg-white/[0.04] pr-7 pl-2.5 text-[13px] text-label-primary"
          >
            <option value={ALL_AGENTS}>Todos os agentes</option>
            {agents.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden
            strokeWidth={1.5}
            className="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2 text-label-secondary"
          />
        </div>
        <SegmentedControl
          ariaLabel="Filtrar por status"
          value={statusFilter}
          onValueChange={setStatusFilter}
          options={filterOptions}
          className="w-full"
        />
      </div>

      <h2 className="px-4 pt-3 pb-1 text-[11px] font-semibold text-label-tertiary">Sessões</h2>
      <ul className="min-h-0 flex-1 space-y-0.5 overflow-y-auto px-2 pb-3">
        {isPending && <li className="px-2 py-1.5 text-[13px] text-label-secondary">Carregando…</li>}
        {isError && (
          <li className="px-2 py-1.5 text-[13px] text-apple-red">Não foi possível carregar as sessões.</li>
        )}
        {!isPending && !isError && visible.length === 0 && (
          <li className="px-2 py-1.5 text-[13px] text-label-secondary">Nenhuma sessão com esse filtro.</li>
        )}
        {visible.map((s) => {
          const active = s.id === ACTIVE_SESSION_ID;
          return (
            <li
              key={s.id}
              aria-current={active ? "true" : undefined}
              className={cn(
                "rounded-control px-2.5 py-1.5",
                active && "bg-white/[0.08]",
              )}
            >
              <div className="flex items-center gap-2">
                <span
                  className={cn("size-2 shrink-0 rounded-full", SESSION_STATUS[s.status].dot)}
                  aria-label={SESSION_STATUS[s.status].label}
                  role="img"
                />
                <span className="truncate text-[13px] font-medium">{s.title}</span>
              </div>
              <div className="mt-0.5 flex justify-between gap-2 pl-4 text-[11px] text-label-secondary">
                <span className="truncate">{s.agent}</span>
                <span className="metric shrink-0">{formatDayTime(s.startedAt)}</span>
              </div>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
