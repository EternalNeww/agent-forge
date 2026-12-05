export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-[var(--border-tertiary)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-6 text-hint text-[var(--ink-tertiary)] sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>Agent-Forge — catalogue de builds d&apos;agents.</p>
        <p>Les agents ne sont pas exécutés sur cette plateforme.</p>
      </div>
    </footer>
  );
}
