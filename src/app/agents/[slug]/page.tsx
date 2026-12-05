import { agents } from "@/lib/agents";
import Link from "next/link";
import { notFound } from "next/navigation";

export default async function AgentPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const agent = agents.find((a) => a.slug === slug);

  if (!agent) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-black text-[#e7e9ea]">
      <header className="border-b border-[#2f3336]">
        <div className="max-w-3xl mx-auto px-6 py-4">
          <Link
            href="/"
            className="text-sm text-[#71767b] hover:text-[#e7e9ea] transition"
          >
            ← Retour aux agents
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-10">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">{agent.name}</h1>
            <p className="text-[#71767b] mt-2 text-sm">par {agent.author}</p>
          </div>
          <div className="text-sm text-[#71767b] text-right space-y-1">
            <div>★ {agent.stars}</div>
            <div>⑂ {agent.forks}</div>
          </div>
        </div>

        <p className="text-lg text-[#e7e9ea] mb-8 leading-relaxed">
          {agent.shortDescription}
        </p>

        <section className="mb-8">
          <h2 className="font-medium text-base mb-2 text-[#e7e9ea]">Use case</h2>
          <p className="text-[#71767b] leading-relaxed">{agent.useCase}</p>
        </section>

        <section className="mb-8">
          <h2 className="font-medium text-base mb-2">Description</h2>
          <p className="text-[#71767b] leading-relaxed whitespace-pre-wrap">
            {agent.longDescription}
          </p>
        </section>

        <section className="mb-8">
          <h2 className="font-medium text-base mb-3">Modèles</h2>
          <div className="flex flex-wrap gap-2">
            {agent.models.map((model) => (
              <span
                key={model}
                className="px-3 py-1 bg-[#1e2126] border border-[#2f3336] text-[#e7e9ea] text-sm rounded-full"
              >
                {model}
              </span>
            ))}
          </div>
        </section>

        <section className="mb-8">
          <h2 className="font-medium text-base mb-3">Outils & connexions</h2>
          <div className="space-y-2">
            {agent.tools.map((tool) => (
              <div
                key={tool.name}
                className="p-4 bg-[#16181c] border border-[#2f3336] rounded-xl"
              >
                <div className="flex items-center gap-2">
                  <span className="font-medium">{tool.name}</span>
                  <span className="text-xs px-2 py-0.5 bg-[#1e2126] border border-[#2f3336] rounded-full text-[#71767b]">
                    {tool.type}
                  </span>
                </div>
                <p className="text-sm text-[#71767b] mt-1.5">{tool.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-8">
          <h2 className="font-medium text-base mb-2">Tags</h2>
          <div className="flex flex-wrap gap-2">
            {agent.tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 bg-[#16181c] border border-[#2f3336] text-sm rounded-full text-[#71767b]"
              >
                {tag}
              </span>
            ))}
          </div>
        </section>

        <a
          href={agent.configUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center px-5 py-2.5 bg-white text-black text-sm font-medium rounded-full hover:bg-zinc-200 transition"
        >
          Voir la configuration →
        </a>
      </main>
    </div>
  );
}
