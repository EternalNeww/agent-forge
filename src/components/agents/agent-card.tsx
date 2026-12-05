import Link from "next/link";
import { GitFork, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { Agent } from "@/lib/data/types";
import { formatCount } from "@/lib/format";

export function AgentCard({ agent }: { agent: Agent }) {
  const extraModels = Math.max(agent.models.length - 2, 0);

  return (
    <Link href={`/agents/${agent.slug}`} className="block h-full rounded-2xl focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
      <Card className="h-full rounded-2xl border border-border bg-surface ring-0 transition-colors hover:border-[#3f4346] hover:bg-surface-elevated">
        <CardHeader>
          <CardTitle className="text-base">{agent.name}</CardTitle>
          <CardDescription className="line-clamp-2">{agent.shortDescription}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-1 flex-col gap-3">
          <div className="flex flex-wrap gap-1.5">
            {agent.models.slice(0, 2).map((model) => (
              <Badge key={model} variant="outline">
                {model}
              </Badge>
            ))}
            {extraModels > 0 ? <Badge variant="secondary">+{extraModels}</Badge> : null}
          </div>
          <div className="mt-auto flex items-end justify-between gap-3 pt-2">
            <div className="flex flex-wrap gap-1.5">
              {agent.tags.slice(0, 3).map((tag) => (
                <Badge key={tag} variant="secondary">
                  {tag}
                </Badge>
              ))}
            </div>
            <div className="flex shrink-0 items-center gap-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Star className="size-3.5" />
                {formatCount(agent.stars)}
              </span>
              <span className="inline-flex items-center gap-1">
                <GitFork className="size-3.5" />
                {formatCount(agent.forks)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
