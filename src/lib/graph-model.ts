import type { Agent } from "@/lib/data/types";

export type GraphNode = {
  id: string;
  label: string;
  kind: "agent" | "tool" | "build";
  href?: string;
  lines: string[];
};

export type GraphEdge = {
  from: string;
  to: string;
  label: string;
};

function toolId(name: string) {
  return `tool:${name.toLowerCase()}`;
}

export function detailGraph(agent: Agent): { nodes: GraphNode[]; edges: GraphEdge[] } {
  const nodes: GraphNode[] = [];
  const ids = new Map<string, string>();
  for (const item of agent.build.agents) {
    nodes.push({
      id: item.id,
      label: item.name,
      kind: "agent",
      lines: [item.role, item.platform, item.model ?? "", item.instructions.slice(0, 280)].filter(Boolean),
    });
    ids.set(item.id.toLowerCase(), item.id);
    ids.set(item.name.toLowerCase(), item.id);
    for (const tool of [...item.mcpServers, ...item.integrations]) {
      const id = toolId(tool.name);
      if (!nodes.some((node) => node.id === id)) {
        nodes.push({
          id,
          label: tool.name,
          kind: "tool",
          lines: [tool.purpose, tool.env.length ? `env : ${tool.env.join(", ")}` : "", tool.setup ?? ""].filter(Boolean),
        });
      }
      ids.set(tool.name.toLowerCase(), id);
    }
  }
  for (const slug of agent.build.links) {
    if (ids.has(slug.toLowerCase())) continue;
    nodes.push({
      id: slug,
      label: slug,
      kind: "build",
      href: `/agents/${slug}`,
      lines: ["Build publié à part", slug],
    });
    ids.set(slug.toLowerCase(), slug);
  }
  const edges = agent.build.connections
    .map((edge) => ({
      from: ids.get(edge.from.toLowerCase()) ?? edge.from,
      to: ids.get(edge.to.toLowerCase()) ?? edge.to,
      label: edge.type.replaceAll("_", " "),
    }))
    .filter((edge) => nodes.some((node) => node.id === edge.from) && nodes.some((node) => node.id === edge.to));
  return { nodes, edges };
}

export function catalogueGraph(agents: Agent[]): { nodes: GraphNode[]; edges: GraphEdge[] } {
  const known = new Set(agents.map((agent) => agent.slug));
  const nodes: GraphNode[] = agents.map((agent) => ({
    id: agent.slug,
    label: agent.name,
    kind: "build",
    href: `/agents/${agent.slug}`,
    lines: [agent.shortDescription, agent.author.username],
  }));
  const edges: GraphEdge[] = [];
  for (const agent of agents) {
    for (const link of agent.build.links) {
      if (known.has(link)) edges.push({ from: agent.slug, to: link, label: "lien" });
    }
    if (agent.parentSlug && known.has(agent.parentSlug)) {
      edges.push({ from: agent.slug, to: agent.parentSlug, label: "fork" });
    }
  }
  return { nodes, edges };
}

export function layoutGraph(nodes: GraphNode[], edges: GraphEdge[], width: number, height: number) {
  const positions = new Map<string, { x: number; y: number }>();
  nodes.forEach((node, index) => {
    const angle = (index / Math.max(nodes.length, 1)) * Math.PI * 2;
    positions.set(node.id, { x: Math.cos(angle) * 1.4, y: Math.sin(angle) * 1.4 });
  });
  for (let step = 0; step < 90; step += 1) {
    for (let i = 0; i < nodes.length; i += 1) {
      for (let j = i + 1; j < nodes.length; j += 1) {
        const a = positions.get(nodes[i].id);
        const b = positions.get(nodes[j].id);
        if (!a || !b) continue;
        let dx = a.x - b.x;
        let dy = a.y - b.y;
        const dist = Math.hypot(dx, dy) || 0.01;
        const force = 0.08 / dist;
        dx = (dx / dist) * force;
        dy = (dy / dist) * force;
        a.x += dx;
        a.y += dy;
        b.x -= dx;
        b.y -= dy;
      }
    }
    for (const edge of edges) {
      const a = positions.get(edge.from);
      const b = positions.get(edge.to);
      if (!a || !b) continue;
      a.x += (b.x - a.x) * 0.04;
      a.y += (b.y - a.y) * 0.04;
      b.x += (a.x - b.x) * 0.04;
      b.y += (a.y - b.y) * 0.04;
    }
    for (const node of nodes) {
      const point = positions.get(node.id);
      if (!point) continue;
      point.x *= 0.98;
      point.y *= 0.98;
    }
  }
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const point of positions.values()) {
    minX = Math.min(minX, point.x);
    minY = Math.min(minY, point.y);
    maxX = Math.max(maxX, point.x);
    maxY = Math.max(maxY, point.y);
  }
  const spanX = maxX - minX || 1;
  const spanY = maxY - minY || 1;
  const placed = new Map<string, { x: number; y: number }>();
  for (const [id, point] of positions) {
    placed.set(id, {
      x: 48 + ((point.x - minX) / spanX) * (width - 96),
      y: 36 + ((point.y - minY) / spanY) * (height - 72),
    });
  }
  return placed;
}
