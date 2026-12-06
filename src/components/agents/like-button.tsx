"use client";

import { Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatCount } from "@/lib/format";

export function LikeButton({
  slug,
  likes,
  compact = false,
}: {
  slug: string;
  likes: number;
  compact?: boolean;
}) {
  const router = useRouter();
  const [count, setCount] = useState(likes);
  const [liked, setLiked] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onLike() {
    const previous = { count, liked };
    setLiked(!liked);
    setCount(count + (liked ? -1 : 1));
    setError(null);
    const response = await fetch(`/api/agents/${slug}/like`, { method: "POST" });
    const data = (await response.json()) as { ok: boolean; liked?: boolean; likes?: number; error?: string };
    if (!data.ok || data.likes === undefined) {
      setLiked(previous.liked);
      setCount(previous.count);
      setError(data.error ?? "Impossible pour le moment.");
      return;
    }
    setLiked(Boolean(data.liked));
    setCount(data.likes);
    router.refresh();
  }

  return (
    <span className="inline-flex flex-col">
      <button
        type="button"
        onClick={() => void onLike()}
        aria-pressed={liked}
        className={`inline-flex items-center gap-1.5 font-mono text-hint ${liked ? "text-ink" : "text-[var(--ink-secondary)]"}`}
      >
        <Heart className="size-3.5" strokeWidth={1.5} fill={liked ? "currentColor" : "none"} />
        {count === 0 ? "J'aime" : compact ? formatCount(count) : `${formatCount(count)} j'aime`}
      </button>
      {error ? <span className="text-hint text-destructive">{error}</span> : null}
    </span>
  );
}
