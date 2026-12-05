import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { AgentSort, TagCount } from "@/lib/data/types";

function buildHref(next: { q?: string; tag?: string; sort?: AgentSort }) {
  const params = new URLSearchParams();
  if (next.q) params.set("q", next.q);
  if (next.tag) params.set("tag", next.tag);
  if (next.sort === "recent") params.set("sort", "recent");
  const value = params.toString();
  return value ? `/?${value}` : "/";
}

export function AgentFilters({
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
    <div className="space-y-4">
      <form action="/" className="flex flex-col gap-2 sm:flex-row">
        {tag ? <input type="hidden" name="tag" value={tag} /> : null}
        {sort === "recent" ? <input type="hidden" name="sort" value="recent" /> : null}
        <Input
          name="q"
          defaultValue={search}
          placeholder="Rechercher un nom ou une description…"
          aria-label="Rechercher un agent"
          className="h-9"
        />
        <Button type="submit" className="h-9">
          Rechercher
        </Button>
      </form>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex gap-1.5 overflow-x-auto pb-1" aria-label="Filtrer par tag">
          <Link href={buildHref({ q: search, sort })}>
            <Badge variant={tag ? "outline" : "default"}>Tous</Badge>
          </Link>
          {tags.map((item) => (
            <Link key={item.tag} href={buildHref({ q: search, tag: item.tag, sort })}>
              <Badge variant={tag === item.tag ? "default" : "outline"}>
                {item.tag}
                <span className="text-[10px] opacity-70">{item.count}</span>
              </Badge>
            </Link>
          ))}
        </div>
        <div className="flex shrink-0 gap-2 text-sm" aria-label="Trier">
          <Button asChild variant={sort === "popular" ? "secondary" : "ghost"} size="sm">
            <Link href={buildHref({ q: search, tag, sort: "popular" })}>Populaires</Link>
          </Button>
          <Button asChild variant={sort === "recent" ? "secondary" : "ghost"} size="sm">
            <Link href={buildHref({ q: search, tag, sort: "recent" })}>Récents</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
