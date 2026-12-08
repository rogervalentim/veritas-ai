"use client";

import { useAgentStore } from "../useAgentStore";
import { formatClock, formatMs, formatTokens, formatUsd } from "../format";

export function Inspector() {
  const steps = useAgentStore((s) => s.steps);
  const selected = useAgentStore((s) => s.steps.find((x) => x.id === s.selectedStepId));

  const totals = steps.reduce(
    (t, s) => ({
      input: t.input + s.tokens.input,
      output: t.output + s.tokens.output,
      cost: t.cost + s.costUsd,
      latency: t.latency + s.latencyMs,
    }),
    { input: 0, output: 0, cost: 0, latency: 0 },
  );
  const maxLatency = Math.max(1, ...steps.map((s) => s.latencyMs));

  return (
    <aside aria-label="Inspetor técnico" className="h-full overflow-y-auto bg-sidebar">
      <Section title="Execução">
        <Metrics
          rows={[
            ["Etapas", String(steps.length)],
            ["Tokens de entrada", formatTokens(totals.input)],
            ["Tokens de saída", formatTokens(totals.output)],
            ["Custo estimado", formatUsd(totals.cost)],
            ["Latência total", formatMs(totals.latency)],
          ]}
        />
      </Section>

      {steps.length > 0 && (
        <Section title="Latência por etapa">
          <ul className="space-y-1.5">
            {steps.map((s) => (
              <li key={s.id} className="grid grid-cols-[52px_1fr_64px] items-center gap-2 text-[11px]">
                <span className="metric text-label-secondary">{s.id.replace("stp_", "#")}</span>
                <span className="h-1 overflow-hidden rounded-full bg-white/[0.06]">
                  <span
                    className="block h-full rounded-full bg-label-secondary"
                    style={{ width: `${(s.latencyMs / maxLatency) * 100}%` }}
                  />
                </span>
                <span className="metric text-right">{formatMs(s.latencyMs)}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title="Etapa selecionada">
        {selected ? (
          <div className="space-y-3">
            <Metrics
              rows={[
                ["ID", selected.id],
                ["Tipo", selected.kind],
                ["Início", formatClock(selected.startedAt)],
                ["Latência", formatMs(selected.latencyMs)],
                ["Tokens in / out", `${formatTokens(selected.tokens.input)} / ${formatTokens(selected.tokens.output)}`],
                ["Custo", formatUsd(selected.costUsd)],
              ]}
            />
            <pre className="metric overflow-x-auto rounded-control bg-black/30 px-2.5 py-2 text-[11px] leading-relaxed text-label-primary/90">
              {JSON.stringify(selected, null, 2)}
            </pre>
          </div>
        ) : (
          <p className="text-[12px] text-label-secondary">Selecione uma etapa na timeline.</p>
        )}
      </Section>
    </aside>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-b border-separator px-4 py-3.5 last:border-b-0">
      <h2 className="mb-2.5 text-[11px] font-semibold text-label-tertiary">{title}</h2>
      {children}
    </section>
  );
}

function Metrics({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="space-y-1.5 text-[12px]">
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-3">
          <dt className="text-label-secondary">{k}</dt>
          <dd className="metric truncate">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
