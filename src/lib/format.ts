import type { ToolType } from "@/lib/data/types";

export function toolTypeLabel(type: ToolType) {
  if (type === "mcp") return "MCP";
  if (type === "api") return "API";
  return "Custom";
}

export function formatCount(value: number) {
  return new Intl.NumberFormat("fr-FR").format(value);
}

/** French: 0 and 2+ use the plural, 1 uses the singular. */
export function frCount(count: number, singular: string, plural: string) {
  return `${formatCount(count)} ${count === 1 ? singular : plural}`;
}

export function engagementLabel(stats: { copies: number; forks: number; likes: number }) {
  return `${frCount(stats.copies, "copie", "copies")} · ${frCount(stats.forks, "fork", "forks")} · ${frCount(stats.likes, "j'aime", "j'aime")}`;
}

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(iso));
}

export function initials(username: string) {
  const parts = username.split(/[-_\s.]+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "?";
  const second = parts[1]?.[0] ?? "";
  return (first + second).toUpperCase();
}

export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function bumpVersion(version: string) {
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(version.trim());
  if (!match) return version;
  return `${match[1]}.${match[2]}.${Number(match[3]) + 1}`;
}
