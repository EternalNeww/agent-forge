import Link from "next/link";
import { agents } from "@/lib/agents";

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
        <div className="max-w-5xl mx-auto px-6 py-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Agent-Forge</h1>
            <p className="text-sm text-zinc-500 mt-1">
              Partagez et découvrez des builds d'agents
            </p>
          </div>
          <button className="px-4 py-2 bg-black text-white text-sm rounded-lg dark:bg-white dark:text-black">
            Publier un agent
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-2">Agents récents</h2>
          <p className="text-zinc-500 text-sm">
            {agents.length} agents partagés par la communauté
          </p>
        </div>

        <div className="grid gap-4">
          {agents.map((agent) => (
            <Link
              key={agent.slug}
              href={`/agents/${agent.slug}`}
              className="block p-5 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">{agent.name}</h3>
                  <p className="text-zinc-600 dark:text-zinc-400 mt-1 text-sm">
                    {agent.shortDescription}
                  </p>
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {agent.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 text-xs bg-zinc-100 dark:bg-zinc-800 rounded-full text-zinc-600 dark:text-zinc-400"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="text-right text-sm text-zinc-500 shrink-0">
                  <div>★ {agent.stars}</div>
                  <div className="mt-1">⑂ {agent.forks}</div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
