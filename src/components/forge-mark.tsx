export function ForgeMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 24" aria-hidden="true" className={className}>
      <circle cx="8" cy="12" r="6" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <line x1="14" y1="12" x2="26" y2="12" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="30" cy="12" r="3.5" fill="currentColor" />
    </svg>
  );
}
