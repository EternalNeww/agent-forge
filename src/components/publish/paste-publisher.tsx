"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AgentCard } from "@/components/agents/agent-card";
import { AgentDetail } from "@/components/agents/agent-detail";
import { ShareBuildButton } from "@/components/share-build-button";
import { Button } from "@/components/ui/button";
import type { Agent, Profile } from "@/lib/data/types";
import { flattenModels, flattenTools, reviewAgentFile, type FileReview } from "@/lib/agent-file";
import { publishSource } from "@/app/actions/publish";

const emptyAuthor: Profile = {
  id: "preview",
  username: "vous",
  avatarUrl: null,
  githubId: null,
};

function previewAgent(review: FileReview, parent: { id: string; name: string; slug: string } | null): Agent | null {
  const file = review.file;
  if (!file) return null;
  const now = new Date().toISOString();
  return {
    id: "preview",
    slug: file.slug,
    name: file.name,
    shortDescription: file.summary,
    longDescription: file.agents.map((agent) => agent.instructions).join("\n\n"),
    useCase: file.summary,
    models: flattenModels(file),
    tools: flattenTools(file),
    configUrl: null,
    authorId: emptyAuthor.id,
    author: emptyAuthor,
    tags: file.tags,
    stars: 0,
    forks: 0,
    views: 0,
    copies: 0,
    likes: 0,
    content: "",
    contentHash: review.hash ?? "",
    license: file.license,
    verified: review.blocked.length === 0 && review.errors.length === 0 && file.score === 100,
    suspicious: review.warnings.length > 0,
    version: file.version,
    build: file,
    parentId: parent?.id ?? null,
    parentSlug: parent?.slug ?? null,
    parentName: parent?.name ?? null,
    createdAt: now,
    updatedAt: now,
  };
}

export function PastePublisher({
  configured,
  initialText,
  parent,
}: {
  configured: boolean;
  initialText: string;
  parent: { id: string; name: string; slug: string } | null;
}) {
  const router = useRouter();
  const [text, setText] = useState(initialText);
  const [review, setReview] = useState<FileReview | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const current = useMemo(() => review, [review]);

  async function parse(next: string) {
    setText(next);
    setMessage(null);
    if (!next.trim()) {
      setReview(null);
      return;
    }
    setReview(await reviewAgentFile(next));
  }

  async function onFile(file: File) {
    const raw = await file.text();
    await parse(raw);
  }

  async function onPublish() {
    setPending(true);
    setMessage(null);
    const result = await publishSource({ raw: text, confirmWarnings: confirm, parentId: parent?.id ?? null });
    setPending(false);
    if (!result.ok) {
      setMessage(result.error);
      if (result.review) setReview(result.review);
      return;
    }
    router.push(`/agents/${result.slug}`);
  }

  const agent = current ? previewAgent(current, parent) : null;
  const blocked = (current?.blocked.length ?? 0) > 0;
  const invalid = !current?.file || (current.errors.length ?? 0) > 0 || blocked;
  const needsConfirm = (current?.warnings.length ?? 0) > 0 && !confirm;

  return (
    <div className="grid items-start gap-8 lg:grid-cols-2">
      <div className="space-y-4">
        {!configured ? (
          <p className="rounded-panel border border-border bg-pane px-4 py-3 text-chrome">
            La publication enregistre la fiche seulement quand PostgreSQL est configuré. Le collage, la validation et l&apos;aperçu fonctionnent déjà.
          </p>
        ) : null}
        {parent ? (
          <p className="rounded-panel border border-border bg-pane px-4 py-3 text-chrome">
            Fork de {parent.name}. Le fichier est prérempli. Changez le slug avant de publier.
          </p>
        ) : null}
        <label className="block">
          <span className="font-mono text-hint tracking-[0.08em] text-[var(--ink-tertiary)] uppercase">Fichier AGENT.md</span>
          <textarea
            value={text}
            onChange={(event) => void parse(event.target.value)}
            placeholder="Collez un AGENT.md, ou déposez un fichier."
            className="mt-2 min-h-[420px] w-full rounded-panel border border-input bg-pane p-4 font-mono text-[13px] leading-6 outline-none focus:border-ink"
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              const file = event.dataTransfer.files[0];
              if (file) void onFile(file);
            }}
          />
        </label>
        <label className="inline-flex cursor-pointer text-chrome text-[var(--ink-secondary)]">
          <input
            type="file"
            accept=".md,.yaml,.yml,.json,text/markdown,text/yaml,application/json"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void onFile(file);
            }}
          />
          Déposer un .md, .yaml ou .json
        </label>
        {current ? (
          <div className="rounded-panel border border-border px-4 py-3">
            <p className="font-mono text-hint text-ink">{current.score}/100</p>
            <ul className="mt-2 space-y-1 text-chrome">
              {current.checklist.map((item) => (
                <li key={item.id} className={item.ok ? "text-[var(--ink-secondary)]" : "text-destructive"}>
                  {item.ok ? "Prêt" : "Manque"} · {item.label}
                  {item.ok ? "" : ` — ${item.hint}`}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {current?.errors.map((issue) => (
          <p key={`${issue.path}-${issue.message}`} className="text-chrome text-destructive">
            {issue.message}
          </p>
        ))}
        {current?.blocked.map((issue) => (
          <p key={issue} className="text-chrome text-destructive">
            {issue}
          </p>
        ))}
        {current?.warnings.map((issue) => (
          <p key={issue} className="text-chrome text-[var(--warn)]">
            {issue}
          </p>
        ))}
        {current && current.warnings.length > 0 ? (
          <label className="flex items-center gap-2 text-chrome">
            <input type="checkbox" checked={confirm} onChange={(event) => setConfirm(event.target.checked)} />
            Je confirme publier malgré l&apos;avertissement.
          </label>
        ) : null}
        {current?.hash ? (
          <p className="font-mono text-hint text-[var(--ink-tertiary)]">sha256 {current.hash.slice(0, 16)}…</p>
        ) : null}
        {message ? <p className="text-chrome">{message}</p> : null}
        <div className="flex flex-wrap gap-2">
          <Button type="button" disabled={pending || invalid || needsConfirm} onClick={() => void onPublish()}>
            {pending ? "Publication…" : "Publier"}
          </Button>
          <ShareBuildButton label="Copier le prompt d'export" variant="outline" />
        </div>
      </div>
      <div className="space-y-4">
        <p className="font-mono text-hint tracking-[0.1em] text-[var(--ink-tertiary)] uppercase">Aperçu</p>
        {agent ? (
          <>
            <AgentCard agent={agent} interactive={false} />
            <div className="rounded-panel border border-border bg-pane p-4">
              <AgentDetail agent={agent} />
            </div>
          </>
        ) : (
          <p className="text-chrome text-[var(--ink-secondary)]">La carte apparaîtra quand le fichier sera lisible.</p>
        )}
      </div>
    </div>
  );
}
