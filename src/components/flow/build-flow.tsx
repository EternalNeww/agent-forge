import type { FlowCard } from "@/lib/flow";

export function BuildFlow({ steps, schedule }: { steps: FlowCard[]; schedule?: string | null }) {
  const vertical = steps.length > 6;
  return (
    <div>
      {schedule ? <p className="mb-4 max-w-[70ch] text-sm leading-6 text-[var(--ink-secondary)]">{schedule}</p> : null}
      <ol className={vertical ? "space-y-3" : "grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(240px,1fr))]"}>
        {steps.map((step) => (
          <li key={`${step.order}-${step.actor}`} className="min-w-0 rounded-panel border border-border bg-pane p-4">
            <p className="font-mono text-xs text-[var(--ink-tertiary)]">{String(step.order).padStart(2, "0")}</p>
            <p className="mt-2 text-base font-semibold text-ink">{step.actor}</p>
            {step.sentence ? <p className="mt-2 line-clamp-4 text-sm leading-6 text-[var(--ink-secondary)]">{step.sentence}</p> : null}
            {step.via ? <p className="mt-3 text-sm text-ink">via {step.via}</p> : null}
          </li>
        ))}
      </ol>
    </div>
  );
}
