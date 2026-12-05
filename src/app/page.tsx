import { redirect } from "next/navigation";
import { Landing } from "@/components/home/landing";
import { getAgentBySlug, listAgents } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; tag?: string; sort?: string }>;
}) {
  const params = await searchParams;
  if (params.q || params.tag || params.sort) {
    const query = new URLSearchParams();
    if (params.q) query.set("q", params.q);
    if (params.tag) query.set("tag", params.tag);
    if (params.sort) query.set("sort", params.sort);
    redirect(`/agents?${query.toString()}`);
  }

  const agents = await listAgents({ sort: "popular" });
  const featured = agents.slice(0, 4);
  const example = (await getAgentBySlug("marketing-supervisor")) ?? agents[0];
  if (!example) {
    redirect("/agents");
  }

  return (
    <main>
      <Landing featured={featured} example={example} />
    </main>
  );
}
