import type { Metadata } from "next";
import { BuildGraph } from "@/components/graph/build-graph";
import { NodeLine } from "@/components/motif";
import { site } from "@/config/site";
import { listAgents } from "@/lib/data";
import { catalogueGraph } from "@/lib/graph-model";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Graphe",
  description: `Carte des builds publiés sur ${site.name}.`,
};

export default async function GraphPage() {
  const agents = await listAgents();
  const graph = catalogueGraph(agents);
  return (
    <main className="mx-auto w-full max-w-[1440px] px-5 py-10 sm:px-8 lg:px-12">
      <NodeLine className="h-6 w-32" />
      <h1 className="mt-4 text-[clamp(36px,4vw,56px)] leading-[0.95] font-semibold tracking-[-0.04em]">Graphe</h1>
      <p className="mt-3 max-w-xl text-body text-[var(--ink-secondary)]">
        Chaque cercle est un build publié. Un trait relie un lien déclaré ou un fork. Cliquez un nœud, puis Ouvrir.
      </p>
      <div className="mt-8">
        <BuildGraph nodes={graph.nodes} edges={graph.edges} height={560} />
      </div>
    </main>
  );
}
