"use client";

import { useEffect, useRef } from "react";
import { Loader2 } from "lucide-react";
import { useAgentStore } from "../useAgentStore";
import { StepCard } from "./StepCard";

export function Timeline() {
  const steps = useAgentStore((s) => s.steps);
  const selectedStepId = useAgentStore((s) => s.selectedStepId);
  const status = useAgentStore((s) => s.status);
  const rejectionReason = useAgentStore((s) => s.rejectionReason);
  const error = useAgentStore((s) => s.error);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [steps.length, status]);

  return (
    <section aria-label="Timeline de execução" className="h-full overflow-y-auto bg-canvas">
      <div className="mx-auto max-w-3xl px-6 py-6">
        <header className="mb-6">
          <p className="text-[11px] text-label-tertiary">Triagem de Bugs</p>
          <h1 className="text-xl font-semibold tracking-[-0.015em]">
            Timeout no checkout após pagamento
          </h1>
        </header>

        {status === "idle" ? (
          <div className="rounded-panel border border-dashed border-separator px-6 py-12 text-center">
            <p className="text-[13px] font-medium">Nenhuma execução em andamento</p>
            <p className="mt-1 text-[13px] text-label-secondary">
              Use Executar na barra de ferramentas para rodar a sessão de demonstração.
            </p>
          </div>
        ) : (
          <ol className="relative space-y-3 before:absolute before:top-3 before:bottom-3 before:left-3 before:w-px before:bg-separator">
            {steps.map((step) => (
              <StepCard key={step.id} step={step} selected={step.id === selectedStepId} />
            ))}
          </ol>
        )}

        {status === "streaming" && (
          <p className="mt-4 flex items-center gap-2 pl-9 text-[12px] text-label-secondary">
            <Loader2 aria-hidden strokeWidth={1.5} className="size-3.5 animate-spin" />
            Aguardando a próxima etapa
          </p>
        )}
        {status === "rejected" && (
          <p className="mt-4 rounded-card bg-apple-red/10 px-3.5 py-2.5 text-[13px] text-apple-red">
            Execução interrompida: {rejectionReason}
          </p>
        )}
        {status === "failed" && (
          <p role="alert" className="mt-4 rounded-card bg-apple-red/10 px-3.5 py-2.5 text-[13px] text-apple-red">
            Falha na execução: {error}
          </p>
        )}
        <div ref={endRef} />
      </div>
    </section>
  );
}
