import { accentVars } from "@/lib/accent";

const fills = ["var(--accent-blue)", "var(--accent-raspberry)", "var(--accent-ember)", "var(--accent-green)", "var(--accent-violet)"];

export function NodeLine({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 180 28" aria-hidden="true" className={`text-ink ${className}`}>
      <circle cx="14" cy="14" r="8" fill="none" stroke="currentColor" strokeWidth="1" />
      <line x1="22" y1="14" x2="150" y2="14" stroke="currentColor" strokeWidth="1" />
      <circle cx="162" cy="14" r="5" fill="currentColor" />
    </svg>
  );
}

export function OrbRow({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`flex items-center gap-3 ${className}`}>
      {fills.map((fill, index) => (
        <span
          key={accentVars[index]}
          className="rounded-full"
          style={{ width: 18 - index * 2, height: 18 - index * 2, background: fill }}
        />
      ))}
      <span className="h-px w-16 bg-[var(--border-primary)]" />
      <span className="size-2 rounded-full border border-ink" />
    </div>
  );
}
