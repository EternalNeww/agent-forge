"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { layoutGraph, type GraphEdge, type GraphNode } from "@/lib/graph-model";

export function BuildGraph({
  nodes,
  edges,
  height = 440,
}: {
  nodes: GraphNode[];
  edges: GraphEdge[];
  height?: number;
}) {
  const width = 760;
  const placed = useMemo(() => layoutGraph(nodes, edges, width, height), [nodes, edges, height]);
  const [hover, setHover] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [view, setView] = useState({ x: 0, y: 0, k: 1 });
  const [drag, setDrag] = useState<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const active = selected ?? hover;
  const neighbor = new Set<string>();
  if (active) {
    neighbor.add(active);
    for (const edge of edges) {
      if (edge.from === active) neighbor.add(edge.to);
      if (edge.to === active) neighbor.add(edge.from);
    }
  }
  const current = nodes.find((node) => node.id === selected);

  return (
    <div className="overflow-hidden rounded-panel border border-border bg-pane">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-[320px] w-full touch-none sm:h-[420px]"
        role="img"
        aria-label="Graphe du build"
        onWheel={(event) => {
          event.preventDefault();
          const next = event.deltaY > 0 ? view.k * 0.92 : view.k * 1.08;
          setView({ ...view, k: Math.min(2.4, Math.max(0.6, next)) });
        }}
        onPointerDown={(event) => {
          if ((event.target as Element).tagName !== "svg") return;
          setDrag({ x: event.clientX, y: event.clientY, ox: view.x, oy: view.y });
        }}
        onPointerMove={(event) => {
          if (!drag) return;
          setView({ ...view, x: drag.ox + event.clientX - drag.x, y: drag.oy + event.clientY - drag.y });
        }}
        onPointerUp={() => setDrag(null)}
        onPointerLeave={() => setDrag(null)}
      >
        <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
          {edges.map((edge) => {
            const from = placed.get(edge.from);
            const to = placed.get(edge.to);
            if (!from || !to) return null;
            const dim = active ? !neighbor.has(edge.from) || !neighbor.has(edge.to) : false;
            const midX = (from.x + to.x) / 2;
            const midY = (from.y + to.y) / 2;
            return (
              <g key={`${edge.from}-${edge.to}-${edge.label}`} opacity={dim ? 0.15 : 1}>
                <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="var(--border-primary)" strokeWidth="1" />
                <text x={midX} y={midY - 6} textAnchor="middle" className="fill-[var(--ink-tertiary)] text-[10px]">
                  {edge.label}
                </text>
              </g>
            );
          })}
          {nodes.map((node) => {
            const point = placed.get(node.id);
            if (!point) return null;
            const dim = active ? !neighbor.has(node.id) : false;
            const hollow = node.kind === "tool";
            return (
              <g
                key={node.id}
                transform={`translate(${point.x} ${point.y})`}
                opacity={dim ? 0.25 : 1}
                className="cursor-pointer"
                onMouseEnter={() => setHover(node.id)}
                onMouseLeave={() => setHover((value) => (value === node.id ? null : value))}
                onClick={() => setSelected(node.id)}
              >
                <circle r="16" fill={hollow ? "var(--pane)" : "var(--ink)"} stroke="var(--ink)" strokeWidth="1" />
                <text y="32" textAnchor="middle" className="fill-ink text-[11px]">
                  {node.label}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
      {current ? (
        <div className="border-t border-[var(--border-tertiary)] px-4 py-3 text-chrome">
          <p className="text-ink">{current.label}</p>
          {current.lines.map((line) => (
            <p key={line} className="mt-1 text-[var(--ink-secondary)]">
              {line}
            </p>
          ))}
          {current.href ? (
            <Link href={current.href} className="mt-2 inline-block underline decoration-[var(--border-primary)] underline-offset-4">
              Ouvrir
            </Link>
          ) : null}
        </div>
      ) : (
        <p className="border-t border-[var(--border-tertiary)] px-4 py-3 text-hint text-[var(--ink-tertiary)]">
          Survolez un nœud. Cliquez pour le détail. Molette pour zoomer, glisser le fond pour déplacer.
        </p>
      )}
    </div>
  );
}
