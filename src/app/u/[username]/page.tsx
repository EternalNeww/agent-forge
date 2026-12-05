import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AgentCard } from "@/components/agents/agent-card";
import { site } from "@/config/site";
import { profileByUsername } from "@/lib/data";
import { formatCount, initials } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  return { title: username, description: `Agents publiés par ${username} sur ${site.name}.` };
}

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const result = await profileByUsername(username);
  if (!result) notFound();

  return (
    <main className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 lg:px-12">
      <div className="flex items-center gap-4">
        <span className="flex size-14 items-center justify-center rounded-full border border-[var(--border-primary)] font-mono">
          {initials(result.profile.username)}
        </span>
        <div>
          <h1 className="text-[clamp(32px,4vw,52px)] leading-none font-semibold tracking-[-0.04em]">
            {result.profile.username}
          </h1>
          <p className="mt-2 font-mono text-hint text-[var(--ink-tertiary)]">
            {formatCount(result.totals.agents)} agents · {formatCount(result.totals.copies)} copies ·{" "}
            {formatCount(result.totals.forks)} forks · {formatCount(result.totals.likes)} j&apos;aime
          </p>
          {result.profile.githubId ? (
            <p className="mt-1 text-hint text-[var(--ink-secondary)]">Auteur GitHub</p>
          ) : null}
        </div>
      </div>
      <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {result.agents.map((agent) => (
          <AgentCard key={agent.id} agent={agent} />
        ))}
      </div>
    </main>
  );
}
