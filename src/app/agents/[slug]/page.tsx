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
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
        <div className="max-w-3xl mx-auto px-6 py-4">
          <Link
            href="/"
            className="text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            ← Retour aux agents
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-10">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{agent.name}</h1>
            <p className="text-zinc-500 mt-2">par {agent.author}</p>
          </div>
          <div className="text-sm text-zinc-500 text-right">
            <div>★ {agent.stars}</div>
            <div>⑂ {agent.forks}</div>
          </div>
        </div>

        <p className="text-lg text-zinc-700 dark:text-zinc-300 mb-8">
          {agent.shortDescription}
        </p>

        <section className="mb-8">
          <h2 className="font-semibold text-lg mb-2">Use case</h2>
          <p className="text-zinc-600 dark:text-zinc-400">{agent.useCase}</p>
        </section>

        <section className="mb-8">
          <h2 className="font-semibold text-lg mb-2">Description</h2>
          <p className="text-zinc-600 dark:text-zinc-400 whitespace-pre-wrap">
            {agent.longDescription}
          </p>
        </section>

        <section className="mb-8">
          <h2 className="font-semibold text-lg mb-3">Modèles</h2>
          <div className="flex flex-wrap gap-2">
            {agent.models.map((model) => (
              <span
                key={model}
                className="px-3 py-1 bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-sm rounded-full"
              >
                {model}
              </span>
            ))}
          </div>
        </section>

        <section className="mb-8">
          <h2 className="font-semibold text-lg mb-3">Outils & connexions</h2>
          <div className="space-y-2">
            {agent.tools.map((tool) => (
              <div
                key={tool.name}
                className="p-3 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg"
              >
                <div className="flex items-center gap-2">
                  <span className="font-medium">{tool.name}</span>
                  <span className="text-xs px-2 py-0.5 bg-zinc-100 dark:bg-zinc-800 rounded text-zinc-500">
                    {tool.type}
                  </span>
                </div>
                <p className="text-sm text-zinc-500 mt-1">{tool.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-8">
          <h2 className="font-semibold text-lg mb-2">Tags</h2>
          <div className="flex flex-wrap gap-2">
            {agent.tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 bg-zinc-100 dark:bg-zinc-800 text-sm rounded-full"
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
          className="inline-flex items-center px-5 py-2.5 bg-black text-white text-sm rounded-lg dark:bg-white dark:text-black hover:opacity-90"
        >
          Voir la configuration →
        </a>
      </main>
    </div>
  );
}
