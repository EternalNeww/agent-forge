import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AgentCard, agentCardData } from "@/components/agents/agent-card";
import { UserAvatar } from "@/components/user-avatar";
import { site } from "@/config/site";
import { profileByUsername } from "@/lib/data";
import { engagementLabel, frCount } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  return pageMetadata({
    title: username,
    description: `Agents publiés par ${username} sur ${site.name}.`,
    path: `/u/${username}`,
  });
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
        <UserAvatar url={result.profile.avatarUrl} username={result.profile.username} className="size-14 text-base" />
        <div>
          <h1 className="text-[clamp(32px,4vw,52px)] leading-none font-semibold tracking-[-0.04em]">
            {result.profile.username}
          </h1>
          <p className="mt-2 font-mono text-hint text-[var(--ink-tertiary)]">
            {frCount(result.totals.agents, "agent", "agents")} · {engagementLabel(result.totals)}
          </p>
          {result.profile.githubId ? (
            <p className="mt-1 text-hint text-[var(--ink-secondary)]">Auteur GitHub</p>
          ) : null}
        </div>
      </div>
      <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {result.agents.map((agent) => (
          <AgentCard key={agent.id} agent={agentCardData(agent)} />
        ))}
      </div>
    </main>
  );
}
