import Link from "next/link";
import { agents } from "@/lib/agents";

export default function Home() {
  return (
    <div className="min-h-screen bg-black text-[#e7e9ea]">
      <header className="border-b border-[#2f3336] bg-[#000000]">
        <div className="max-w-5xl mx-auto px-6 py-5 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Agent-Forge</h1>
            <p className="text-sm text-[#71767b] mt-0.5">
              Partagez et découvrez des builds d&apos;agents
            </p>
          </div>
          <button className="px-4 py-2 bg-white text-black text-sm font-medium rounded-full hover:bg-zinc-200 transition">
            Publier un agent
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="mb-8">
          <h2 className="text-lg font-semibold">Agents récents</h2>
          <p className="text-[#71767b] text-sm mt-1">
            {agents.length} agents partagés par la communauté
          </p>
        </div>

        <div className="grid gap-3">
          {agents.map((agent) => (
            <Link
              key={agent.slug}
              href={`/agents/${agent.slug}`}
              className="block p-5 bg-[#16181c] border border-[#2f3336] rounded-2xl hover:bg-[#1e2126] hover:border-[#3f4346] transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h3 className="font-medium text-base">{agent.name}</h3>
                  <p className="text-[#71767b] mt-1 text-sm leading-relaxed">
                    {agent.shortDescription}
                  </p>
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {agent.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-0.5 text-xs bg-[#1e2126] border border-[#2f3336] rounded-full text-[#71767b]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="text-right text-sm text-[#71767b] shrink-0 space-y-1">
                  <div>★ {agent.stars}</div>
                  <div>⑂ {agent.forks}</div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
