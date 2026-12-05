import { site } from "@/config/site";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-[var(--border-tertiary)]">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-1 px-5 py-6 text-hint text-[var(--ink-tertiary)] sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
        <p>{site.name} — {site.tagline}</p>
        <p>Les agents ne sont pas exécutés sur cette plateforme.</p>
      </div>
    </footer>
  );
}
