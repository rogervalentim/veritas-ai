"use client";

import { memo, useEffect, useState } from "react";
import { FileCheck2, Lightbulb, ShieldAlert, Wrench, type LucideIcon } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { Step, StepKind } from "@/shared/schemas/agent";
import { decide } from "../agentRun";
import { formatMs } from "../format";
import { useAgentStore } from "../useAgentStore";

const KIND: Record<StepKind, { label: string; icon: LucideIcon; tint: string }> = {
  THOUGHT: { label: "Raciocínio", icon: Lightbulb, tint: "text-label-secondary" },
  TOOL_CALL: { label: "Ferramenta", icon: Wrench, tint: "text-apple-blue" },
  HITL_GATE: { label: "Aprovação", icon: ShieldAlert, tint: "text-apple-orange" },
  FINAL_OUTPUT: { label: "Resposta final", icon: FileCheck2, tint: "text-apple-green" },
};

const json = (value: unknown) => JSON.stringify(value, null, 2);

interface StepCardProps {
  step: Step;
  selected: boolean;
}

// Memoized: a new step arriving must not re-render the cards already on screen.
export const StepCard = memo(function StepCard({ step, selected }: StepCardProps) {
  const selectStep = useAgentStore((s) => s.selectStep);
  const { label, icon: Icon, tint } = KIND[step.kind];
  const tool = step.kind === "TOOL_CALL" || step.kind === "HITL_GATE" ? step.tool : null;
  const title = tool ? `${label}: ${tool}` : label;

  return (
    <li className="relative pl-9">
      <span
        aria-hidden
        className="absolute top-2.5 left-0 flex size-6 items-center justify-center rounded-full bg-surface ring-4 ring-canvas"
      >
        <Icon strokeWidth={1.5} className={cn("size-3.5", tint)} />
      </span>
      <article
        aria-label={title}
        className={cn(
          "rounded-card border bg-surface/60 transition-colors",
          selected ? "border-apple-blue/50" : "border-separator",
          step.kind === "HITL_GATE" && !selected && "border-apple-orange/40",
        )}
      >
        <button
          type="button"
          onClick={() => selectStep(step.id)}
          aria-pressed={selected}
          aria-label={`Inspecionar etapa ${title}`}
          className="flex w-full items-center gap-2 rounded-t-card px-3.5 pt-2.5 pb-1.5 text-left"
        >
          <span className={cn("text-[11px] font-semibold", tint)}>{label}</span>
          {tool && <code className="metric truncate text-[13px] font-medium">{tool}</code>}
          <span className="metric ml-auto shrink-0 text-[11px] text-label-secondary">
            {formatMs(step.latencyMs)}
          </span>
        </button>
        <div className="px-3.5 pb-3">
          <StepBody step={step} />
        </div>
      </article>
    </li>
  );
});

function StepBody({ step }: { step: Step }) {
  switch (step.kind) {
    case "THOUGHT":
      return (
        <details open className="group">
          <summary className="cursor-pointer text-[12px] text-label-secondary select-none">
            <span className="group-open:hidden">Mostrar raciocínio</span>
            <span className="hidden group-open:inline">Ocultar raciocínio</span>
          </summary>
          <StreamText
            stepId={step.id}
            fallback={step.text}
            className="mt-1.5 text-[13px] leading-relaxed text-label-primary/90"
          />
        </details>
      );
    case "TOOL_CALL":
      return <JsonBlock label="Parâmetros" value={step.input} />;
    case "HITL_GATE":
      return <HitlGate stepId={step.id} reason={step.reason} payload={step.payload} />;
    case "FINAL_OUTPUT":
      return (
        <div className="space-y-3">
          <ConfidenceMeter value={step.confidence} />
          {/* shortcut: plain pre-wrap text; render sanitized Markdown once the feedback stage adds a renderer */}
          <StreamText
            stepId={step.id}
            fallback={step.markdown}
            className="text-[13px] leading-relaxed whitespace-pre-wrap"
          />
        </div>
      );
  }
}

interface StreamTextProps {
  stepId: string;
  fallback: string;
  className: string;
}

// The only node subscribed to the token buffer: streaming re-renders this text, not the card around it.
const StreamText = memo(function StreamText({ stepId, fallback, className }: StreamTextProps) {
  const text = useAgentStore((s) => s.buffers[stepId]) ?? fallback;
  return <p className={className}>{text}</p>;
});

function JsonBlock({ label, value }: { label: string; value: unknown }) {
  return (
    <div>
      <div className="mb-1 text-[11px] text-label-tertiary">{label}</div>
      <pre className="metric overflow-x-auto rounded-control bg-black/30 px-2.5 py-2 text-[12px] leading-relaxed text-label-primary/90">
        {json(value)}
      </pre>
    </div>
  );
}

function ConfidenceMeter({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="text-[11px] text-label-secondary">Confiança</span>
      <div
        role="meter"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Confiança da resposta"
        className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.08]"
      >
        <div className="h-full rounded-full bg-apple-green" style={{ width: `${value}%` }} />
      </div>
      <span className="metric text-[12px]">{value}%</span>
    </div>
  );
}

interface HitlGateProps {
  stepId: string;
  reason: string;
  payload: Record<string, unknown>;
}

function HitlGate({ stepId, reason, payload }: HitlGateProps) {
  const decision = useAgentStore((s) => s.decisions[stepId]);
  const pending = useAgentStore((s) => s.status === "awaiting_approval") && !decision;
  const [rejectReason, setRejectReason] = useState("");
  const approve = () => decide("approve");
  const doReject = () => decide("reject", rejectReason.trim() || "Rejeitado pelo operador");

  useEffect(() => {
    if (!pending) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        decide("approve");
      } else if (e.key === "Escape") {
        e.preventDefault();
        decide("reject", rejectReason.trim() || "Rejeitado pelo operador");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pending, rejectReason]);

  return (
    <div className="space-y-3">
      <p className="text-[13px] text-label-primary/90">{reason}</p>
      <JsonBlock label="Payload" value={payload} />
      {pending ? (
        <div className="space-y-2">
          <label htmlFor={`${stepId}-reason`} className="sr-only">
            Motivo da rejeição
          </label>
          <input
            id={`${stepId}-reason`}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Motivo da rejeição (opcional)"
            className="h-7 w-full rounded-control border border-separator bg-white/[0.04] px-2.5 text-[13px] placeholder:text-label-tertiary"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={doReject}
              className="flex h-7 items-center gap-2 rounded-control bg-white/[0.08] px-3 text-[13px] font-medium hover:bg-white/[0.12]"
            >
              Rejeitar <Kbd>esc</Kbd>
            </button>
            <button
              type="button"
              onClick={approve}
              className="flex h-7 items-center gap-2 rounded-control bg-apple-blue px-3 text-[13px] font-medium text-white hover:bg-apple-blue/90"
            >
              Aprovar <Kbd className="bg-white/20 text-white">⌘↩</Kbd>
            </button>
          </div>
        </div>
      ) : decision ? (
        <p
          className={cn(
            "text-[12px] font-medium",
            decision === "approved" ? "text-apple-green" : "text-apple-red",
          )}
        >
          {decision === "approved" ? "Aprovado pelo operador" : "Rejeitado pelo operador"}
        </p>
      ) : null}
    </div>
  );
}

export function Kbd({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        "metric rounded-[4px] bg-white/[0.08] px-1 py-px text-[10px] text-label-secondary",
        className,
      )}
    >
      {children}
    </kbd>
  );
}
