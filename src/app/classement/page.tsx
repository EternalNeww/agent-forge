import type { Metadata } from "next";
import Link from "next/link";
import { NodeLine, OrbRow } from "@/components/motif";
import { site } from "@/config/site";
import { leaderboard } from "@/lib/data";
import type { AgentRank, Board, Period, ProfileRank } from "@/lib/data/types";
import { formatCount } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Classement",
  description: `Profils et agents les plus repris sur ${site.name}.`,
};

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
  const podium = rows.slice(0, 3);
  const rest = rows.slice(3, 20);

  return (
    <main className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 lg:px-12">
      <OrbRow />
      <NodeLine className="mt-4 h-7 w-48" />
      <h1 className="mt-4 text-[clamp(40px,5vw,72px)] leading-[0.92] font-semibold tracking-[-0.045em]">
        Classement
      </h1>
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

      <ol className="mt-10 grid gap-4 md:grid-cols-3">
        {podium.map((row, index) => {
          const name = "username" in row ? row.username : row.name;
          const value = "score" in row ? row.score : row.value;
          const link = "username" in row ? `/u/${row.username}` : `/agents/${(row as AgentRank).slug}`;
          return (
            <li key={name} className="rounded-panel border border-border bg-pane p-5">
              <div className="flex items-center gap-3">
                <span
                  className="rounded-full"
                  style={{
                    width: 36 - index * 8,
                    height: 36 - index * 8,
                    background: index === 0 ? "var(--accent-ember)" : index === 1 ? "var(--accent-blue)" : "var(--accent-violet)",
                  }}
                />
                <span className="font-mono text-hint text-[var(--ink-tertiary)]">0{index + 1}</span>
              </div>
              <Link href={link} className="mt-4 block text-title-md">
                {name}
              </Link>
              <p className="mt-2 font-mono text-hint">{formatCount(value)}</p>
            </li>
          );
        })}
      </ol>

      <ol className="mt-8 divide-y divide-[var(--border-tertiary)]">
        {rest.map((row, index) => {
          const profile = row as ProfileRank;
          const agent = row as AgentRank;
          const isProfile = "username" in row;
          return (
            <li key={isProfile ? profile.username : agent.slug} className="flex items-baseline justify-between gap-4 py-3">
              <Link href={isProfile ? `/u/${profile.username}` : `/agents/${agent.slug}`} className="text-chrome">
                <span className="mr-3 font-mono text-hint text-[var(--ink-tertiary)]">{index + 4}</span>
                {isProfile ? profile.username : agent.name}
              </Link>
              <span className="font-mono text-hint">{formatCount(isProfile ? profile.score : agent.value)}</span>
            </li>
          );
        })}
      </ol>
    </main>
  );
}
