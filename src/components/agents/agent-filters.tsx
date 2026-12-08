import Link from "next/link";
import { Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AgentSort, TagCount } from "@/lib/data/types";

function buildHref(next: { q?: string; tag?: string; sort?: AgentSort }) {
  const params = new URLSearchParams();
  if (next.q) params.set("q", next.q);
  if (next.tag) params.set("tag", next.tag);
  if (next.sort === "recent") params.set("sort", "recent");
  const value = params.toString();
  return value ? `/agents?${value}` : "/agents";
}

function TagList({
  search,
  tag,
  sort,
  tags,
}: {
  search: string;
  tag: string;
  sort: AgentSort;
  tags: TagCount[];
}) {
  return (
    <div className="mt-3 flex flex-wrap gap-1.5" aria-label="Filtrer par tag">
      <Link href={buildHref({ q: search, sort })}>
        <Badge variant={tag ? "outline" : "default"}>Tous</Badge>
      </Link>
      {tags.map((item) => (
        <Link key={item.tag} href={buildHref({ q: search, tag: item.tag, sort })}>
          <Badge variant={tag === item.tag ? "default" : "outline"}>
            <span className="size-1 rounded-full bg-current opacity-50" />
            {item.tag}
            <span className="font-mono text-[11px] opacity-70">{item.count}</span>
          </Badge>
        </Link>
      ))}
    </div>
  );
}

export function AgentSearch({
  search,
  tag,
  sort,
}: {
  search: string;
  tag: string;
  sort: AgentSort;
}) {
  return (
    <form
      id="recherche"
      action="/agents"
      className="flex h-11 min-w-0 items-center gap-2 overflow-hidden rounded-pill border border-[var(--border-secondary)] bg-pane pr-1.5 pl-4"
    >
      {tag ? <input type="hidden" name="tag" value={tag} /> : null}
      {sort === "recent" ? <input type="hidden" name="sort" value="recent" /> : null}
      <Search className="size-4 shrink-0 text-[var(--ink-secondary)]" strokeWidth={1.5} />
      <input
        id="agent-search"
        name="q"
        defaultValue={search}
        placeholder="Chercher un agent…"
        aria-label="Rechercher un agent"
        className="h-full w-full min-w-0 flex-1 bg-transparent text-body text-ink outline-none placeholder:text-[var(--ink-tertiary)]"
      />
      <span className="hidden font-mono text-hint text-[var(--ink-tertiary)] sm:inline">/</span>
      <Button type="submit" className="h-8 shrink-0 rounded-pill px-3">
        Rechercher
      </Button>
    </form>
  );
}

export function AgentFilterSidebar({
  search,
  tag,
  sort,
  tags,
}: {
  search: string;
  tag: string;
  sort: AgentSort;
  tags: TagCount[];
}) {
  return (
    <aside className="min-w-0 lg:sticky lg:top-20">
      <p className="font-mono text-hint tracking-[0.1em] text-[var(--ink-tertiary)] uppercase">Trier</p>
      <div className="mt-3 flex gap-1.5 lg:flex-col" aria-label="Trier">
        <Button asChild variant={sort === "popular" ? "default" : "outline"} size="sm" className="justify-start rounded-pill">
          <Link href={buildHref({ q: search, tag, sort: "popular" })}>Populaires</Link>
        </Button>
        <Button asChild variant={sort === "recent" ? "default" : "outline"} size="sm" className="justify-start rounded-pill">
          <Link href={buildHref({ q: search, tag, sort: "recent" })}>Récents</Link>
        </Button>
      </div>

      <details className="mt-6 lg:hidden" {...(tag ? { open: true } : {})}>
        <summary className="cursor-pointer font-mono text-hint tracking-[0.1em] text-[var(--ink-tertiary)] uppercase">
          Filtres
        </summary>
        <TagList search={search} tag={tag} sort={sort} tags={tags} />
      </details>
      <div className="mt-6 hidden lg:block">
        <p className="font-mono text-hint tracking-[0.1em] text-[var(--ink-tertiary)] uppercase">Tags</p>
        <TagList search={search} tag={tag} sort={sort} tags={tags} />
      </div>
    </aside>
  );
}
