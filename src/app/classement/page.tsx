import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/config/site";
import { leaderboard } from "@/lib/data";
import type { AgentRank, Board, Period, ProfileRank } from "@/lib/data/types";
import { engagementLabel, frCount } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "Classement",
  description: `Profils et agents les plus repris sur ${site.name}.`,
  path: "/classement",
});

const boards: { id: Board; label: string }[] = [
  { id: "profiles", label: "Profils" },
  { id: "copies", label: "Les plus copiés" },
  { id: "forks", label: "Les plus forkés" },
  { id: "likes", label: "Les plus aimés" },
];

const periods: { id: Period; label: string }[] = [
  { id: "7", label: "7 jours" },
  { id: "30", label: "30 jours" },
  { id: "all", label: "Tout" },
];

function href(board: Board, period: Period) {
  return `/classement?vue=${board}&periode=${period}`;
}

export default async function ClassementPage({
  searchParams,
}: {
  searchParams: Promise<{ vue?: string; periode?: string }>;
}) {
  const params = await searchParams;
  const board: Board = boards.some((item) => item.id === params.vue) ? (params.vue as Board) : "profiles";
  const period: Period = params.periode === "7" || params.periode === "30" ? params.periode : "all";
  const rows = await leaderboard(board, period);

  return (
    <main className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 lg:px-12">
      <h1 className="text-[clamp(40px,5vw,64px)] leading-[0.95] font-semibold tracking-[-0.045em] text-ink">Classement</h1>
      <div className="mt-6 flex flex-wrap gap-2">
        {boards.map((item) => (
          <Link
            key={item.id}
            href={href(item.id, period)}
            className={`rounded-pill border px-3 py-1 text-chrome ${item.id === board ? "border-ink bg-primary text-primary-foreground" : "border-[var(--border-primary)]"}`}
          >
            {item.label}
          </Link>
        ))}
      </div>
      <div className="mt-3 flex gap-3 font-mono text-hint text-[var(--ink-tertiary)]">
        {periods.map((item) => (
          <Link key={item.id} href={href(board, item.id)} className={item.id === period ? "text-ink" : ""}>
            {item.label}
          </Link>
        ))}
      </div>

      <ol className="mt-10 divide-y divide-[var(--border-tertiary)] border-t border-[var(--border-tertiary)]">
        {rows.map((row, index) => {
          const profile = row as ProfileRank;
          const agent = row as AgentRank;
          const isProfile = "username" in row;
          const stat =
            board === "profiles"
              ? engagementLabel(profile)
              : board === "copies"
                ? frCount(agent.value, "copie", "copies")
                : board === "forks"
                  ? frCount(agent.value, "fork", "forks")
                  : frCount(agent.value, "j'aime", "j'aime");
          return (
            <li key={isProfile ? profile.username : agent.slug} className="flex items-baseline justify-between gap-4 py-4">
              <Link href={isProfile ? `/u/${profile.username}` : `/agents/${agent.slug}`} className="min-w-0 text-chrome">
                <span className="mr-3 font-mono text-hint text-[var(--ink-tertiary)]">{String(index + 1).padStart(2, "0")}</span>
                {isProfile ? profile.username : agent.name}
              </Link>
              <span className="shrink-0 text-right font-mono text-hint text-[var(--ink-secondary)]">{stat}</span>
            </li>
          );
        })}
      </ol>
    </main>
  );
}
