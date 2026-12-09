"use client";

import { Play, RotateCcw, Square } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { startRun, stopRun } from "../agentRun";
import { ACTIVE_SESSION_ID } from "../mocks";
import { RUN_STATUS } from "../status";
import { useAgentStore } from "../useAgentStore";

export function Toolbar() {
  const status = useAgentStore((s) => s.status);
  const reset = useAgentStore((s) => s.reset);
  const meta = RUN_STATUS[status];
  const active = status === "streaming" || status === "awaiting_approval";

  return (
    <header className="flex h-12 shrink-0 items-center gap-3 border-b border-separator bg-sidebar/80 px-4 backdrop-blur-xl">
      <span className="text-[13px] font-semibold tracking-[-0.015em]">Veritas</span>
      <span aria-hidden className="h-4 w-px bg-separator" />
      <span className="metric truncate text-[12px] text-label-secondary">{ACTIVE_SESSION_ID}</span>

      <div
        role="status"
        aria-live="polite"
        className="mx-auto flex items-center gap-2 rounded-full bg-white/[0.06] px-3 py-1 text-[12px]"
      >
        <span aria-hidden className={cn("size-2 rounded-full", meta.dot)} />
        <span className={meta.text}>{meta.label}</span>
      </div>

      <div className="flex items-center gap-1.5">
        {active ? (
          <ToolbarButton label="Parar" onClick={stopRun} icon={<Square strokeWidth={1.5} className="size-3.5" />} />
        ) : (
          <>
            {status !== "idle" && (
              <ToolbarButton label="Limpar" onClick={reset} icon={<RotateCcw strokeWidth={1.5} className="size-3.5" />} />
            )}
            <ToolbarButton
              primary
              label="Executar"
              onClick={startRun}
              icon={<Play strokeWidth={1.5} className="size-3.5" />}
            />
          </>
        )}
      </div>
    </header>
  );
}

interface ToolbarButtonProps {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  primary?: boolean;
}

function ToolbarButton({ label, icon, onClick, primary }: ToolbarButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex h-7 items-center gap-1.5 rounded-control px-2.5 text-[13px] font-medium",
        primary
          ? "bg-apple-blue text-white hover:bg-apple-blue/90"
          : "bg-white/[0.06] text-label-primary hover:bg-white/[0.1]",
      )}
    >
      {icon}
      {label}
    </button>
  );
}
