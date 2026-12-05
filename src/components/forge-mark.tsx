export function ForgeMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={className}
    >
      <rect width="32" height="32" rx="8" fill="currentColor" className="text-primary" />
      <path
        d="M9 20.5h14M11.5 20.5l1.2-6.2h6.6l1.2 6.2M16 8.5v3.2M13.2 9.8l2.8 1.9 2.8-1.9"
        fill="none"
        stroke="currentColor"
        className="text-primary-foreground"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
