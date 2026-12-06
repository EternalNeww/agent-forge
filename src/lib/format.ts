import type { ToolType } from "@/lib/data/types";

export function toolTypeLabel(type: ToolType) {
  if (type === "mcp") return "MCP";
  if (type === "api") return "API";
  return "Custom";
}

export function formatCount(value: number) {
  return new Intl.NumberFormat("fr-FR").format(value);
}

export function formatEngagement(value: number) {
  return value > 0 ? formatCount(value) : "Nouveau";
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
