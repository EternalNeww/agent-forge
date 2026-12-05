import type { ReactNode } from "react";

export function NodeLine({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 180 28" aria-hidden="true" className={`text-[var(--ink-tertiary)] ${className}`}>
      <circle cx="12" cy="14" r="7" fill="none" stroke="currentColor" strokeWidth="1" />
      <line x1="19" y1="14" x2="158" y2="14" stroke="currentColor" strokeWidth="1" />
      <circle cx="166" cy="14" r="4" fill="currentColor" />
    </svg>
  );
}

export function DiagramPanel({
  className = "",
  children,
}: {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={`relative overflow-hidden rounded-panel border border-border bg-pane ${className}`}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(circle, color-mix(in srgb, var(--ink) 22%, transparent) 0.9px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      />
      <svg viewBox="0 0 320 320" aria-hidden="true" className="pointer-events-none absolute top-6 left-4 size-44 text-[var(--ink-tertiary)] sm:size-56">
        <circle cx="150" cy="150" r="120" fill="none" stroke="currentColor" strokeWidth="1" />
      </svg>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-8 bottom-10 h-2 w-16 rounded-full bg-[color-mix(in_srgb,var(--ink)_28%,transparent)]"
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
