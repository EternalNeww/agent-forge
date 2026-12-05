const nodes = [
  { id: "supervisor", label: "Superviseur", x: 210, y: 78, hollow: false },
  { id: "research", label: "Recherche", x: 78, y: 210, hollow: false },
  { id: "writer", label: "Rédaction", x: 210, y: 250, hollow: false },
  { id: "outstand", label: "Outstand", x: 342, y: 210, hollow: true },
];

const edges = [
  { from: "supervisor", to: "research", label: "délègue" },
  { from: "supervisor", to: "writer", label: "envoie" },
  { from: "supervisor", to: "outstand", label: "publie" },
];

export function HeroGraph() {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  return (
    <svg viewBox="0 0 420 340" className="h-full w-full" role="img" aria-label="Aperçu d'un graphe de build">
      {edges.map((edge) => {
        const from = byId.get(edge.from);
        const to = byId.get(edge.to);
        if (!from || !to) return null;
        return (
          <g key={edge.label}>
            <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="var(--border-primary)" />
            <text x={(from.x + to.x) / 2} y={(from.y + to.y) / 2 - 8} textAnchor="middle" className="fill-[var(--ink-tertiary)] text-[11px]">
              {edge.label}
            </text>
          </g>
        );
      })}
      {nodes.map((node) => (
        <g key={node.id} transform={`translate(${node.x} ${node.y})`}>
          <circle r="7" fill={node.hollow ? "none" : "var(--ink)"} stroke="var(--ink)" strokeWidth="1.25" />
          <text y="28" textAnchor="middle" className="fill-ink text-[13px]">
            {node.label}
          </text>
        </g>
      ))}
    </svg>
  );
}
