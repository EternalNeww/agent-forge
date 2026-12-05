import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/config/site";
import { listAgents } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Liens",
  description: `Qui appelle qui sur ${site.name}.`,
};

export default async function GraphPage() {
  const agents = await listAgents();
  const known = new Set(agents.map((agent) => agent.slug));
  return (
    <main className="mx-auto w-full max-w-[720px] px-5 py-12 sm:px-8">
      <h1 className="text-3xl font-semibold tracking-[-0.03em] text-ink">Liens entre builds</h1>
      <p className="mt-3 text-sm text-[var(--ink-secondary)]">Chaque ligne est un build. En dessous, les builds qu&apos;il appelle, et son fork s&apos;il en a un.</p>
      <ul className="mt-8 divide-y divide-[var(--border-tertiary)]">
        {agents.map((agent) => {
          const links = agent.build.links.filter((slug) => known.has(slug));
          return (
            <li key={agent.slug} className="py-4">
              <Link href={`/agents/${agent.slug}`} className="text-base font-semibold text-ink underline-offset-4 hover:underline">
                {agent.name}
              </Link>
              {links.length ? (
                <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                  Appelle{" "}
                  {links.map((slug, index) => (
                    <span key={slug}>
                      {index > 0 ? ", " : null}
                      <Link href={`/agents/${slug}`} className="text-ink underline underline-offset-4">
                        {slug}
                      </Link>
                    </span>
                  ))}
                </p>
              ) : null}
              {agent.parentSlug ? (
                <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                  Fork de{" "}
                  <Link href={`/agents/${agent.parentSlug}`} className="text-ink underline underline-offset-4">
                    {agent.parentName ?? agent.parentSlug}
                  </Link>
                </p>
              ) : null}
            </li>
          );
        })}
      </ul>
    </main>
  );
}
