import type { FlowCard } from "@/lib/flow";

export function BuildFlow({ steps, schedule }: { steps: FlowCard[]; schedule?: string | null }) {
  return (
    <div>
      {schedule ? <p className="mb-4 text-sm text-[var(--ink-secondary)]">{schedule}</p> : null}
      <ol className="flex flex-col gap-3 md:flex-row md:items-stretch">
        {steps.map((step, index) => (
          <li key={`${step.order}-${step.actor}`} className="flex min-w-0 flex-1 flex-col gap-3 md:flex-row md:items-stretch">
            {index > 0 ? (
              <div className="flex items-center gap-2 md:w-14 md:flex-col md:justify-center">
                <span aria-hidden="true" className="text-sm text-ink md:hidden">
                  ↓
                </span>
                <span aria-hidden="true" className="hidden text-sm text-ink md:inline">
                  →
                </span>
                {step.condition ? (
                  <span className="rounded-md border border-[var(--border-primary)] px-1.5 py-0.5 text-sm text-ink">{step.condition}</span>
                ) : null}
              </div>
            ) : null}
            <article className="min-w-0 flex-1 rounded-panel border border-border bg-pane p-4">
              <p className="text-sm text-[var(--ink-secondary)]">{step.order}</p>
              <p className="mt-1 text-base font-semibold text-ink">{step.actor}</p>
              <p className="mt-2 text-sm text-[var(--ink-secondary)]">{step.sentence}</p>
              {step.via ? <p className="mt-3 text-sm text-ink">via {step.via}</p> : null}
            </article>
          </li>
        ))}
      </ol>
    </div>
  );
}
