"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BuildFlow } from "@/components/flow/build-flow";
import { CopyInstallButton } from "@/components/agents/copy-install-button";
import { Button } from "@/components/ui/button";
import { publishSource } from "@/app/actions/publish";
import { reviewAgentFile, type FileReview } from "@/lib/agent-file";
import { ficheStory, scheduleLabel } from "@/lib/flow";
import { publishMessage } from "@/lib/share-doc";

export function PastePublisher({
  configured,
  signedIn,
  initialText,
  initialReview = null,
  parent,
  draftId = null,
  loginNext = "/publish",
  showAgentLinkStep = true,
}: {
  configured: boolean;
  signedIn: boolean;
  initialText: string;
  initialReview?: FileReview | null;
  parent: { id: string; name: string; slug: string } | null;
  draftId?: string | null;
  loginNext?: string;
  showAgentLinkStep?: boolean;
}) {
  const router = useRouter();
  const [text, setText] = useState(initialText);
  const [review, setReview] = useState<FileReview | null>(initialReview);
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
    await parse(await file.text());
  }

  async function onPublish() {
    setPending(true);
    setMessage(null);
    const result = await publishSource({
      raw: text,
      confirmWarnings: confirm,
      parentId: parent?.id ?? null,
      draftId: draftId ?? null,
    });
    setPending(false);
    if (!result.ok) {
      setMessage(result.error);
      if (result.review) setReview(result.review);
      return;
    }
    router.push(`/agents/${result.slug}`);
  }

  const story = current?.file ? ficheStory(current.file) : null;
  const blocked = (current?.blocked.length ?? 0) > 0;
  const invalid = !current?.file || (current.errors.length ?? 0) > 0 || blocked;
  const needsConfirm = (current?.warnings.length ?? 0) > 0 && !confirm;

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_280px]">
      <div className="space-y-10">
        {!configured ? (
          <p className="text-sm text-[var(--ink-secondary)]">
            La publication sera enregistrée quand PostgreSQL sera configuré. Le collage et la vérification marchent déjà.
          </p>
        ) : null}
        {parent ? (
          <p className="text-sm text-[var(--ink-secondary)]">
            Fork de {parent.name}. Le fichier est prérempli. Change le slug avant de publier.
          </p>
        ) : null}

        {showAgentLinkStep ? (
          <section className="space-y-3">
            <h2 className="text-base font-semibold text-ink">1. Donne ce lien à ton agent</h2>
            <p className="max-w-xl text-sm text-[var(--ink-secondary)]">
              Il lit publier.md, inspecte sa session, puis t&apos;envoie un lien ou le fichier.
            </p>
            <p className="max-w-xl break-all font-mono text-sm text-ink">{publishMessage()}</p>
            <CopyInstallButton text={publishMessage()} label="Copier le message" copiedLabel="Message copié" className="h-11 px-5" />
            <p className="text-sm text-[var(--ink-secondary)]">Colle-le à ton agent.</p>
          </section>
        ) : null}

        <section className="space-y-3">
          <h2 className="text-base font-semibold text-ink">
            {showAgentLinkStep ? "2. Ton agent te donne un lien, ou colle le résultat" : "Fiche reçue"}
          </h2>
          <textarea
            value={text}
            onChange={(event) => void parse(event.target.value)}
            placeholder="Colle l'AGENT.md."
            className="min-h-[280px] w-full rounded-panel border border-input bg-pane p-4 font-mono text-sm leading-6 text-ink outline-none focus:border-ink"
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              const file = event.dataTransfer.files[0];
              if (file) void onFile(file);
            }}
          />
          <label className="inline-flex cursor-pointer text-sm text-ink underline underline-offset-4">
            <input
              type="file"
              accept=".md,.yaml,.yml,.json,text/markdown,text/yaml,application/json"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void onFile(file);
              }}
            />
            Ou dépose un fichier
          </label>
        </section>

        <section className="space-y-4">
          <h2 className="text-base font-semibold text-ink">3. Publie</h2>
          {current?.file ? (
            <div className="space-y-3">
              <p className="text-base font-semibold text-ink">{current.file.name}</p>
              <p className="max-w-[70ch] text-sm leading-6 text-[var(--ink-secondary)]">{current.file.summary}</p>
              {story?.kind === "flow" ? (
                <BuildFlow steps={story.steps} schedule={scheduleLabel(current.file.schedule, current.file.routines)} />
              ) : null}
            </div>
          ) : (
            <p className="text-sm text-[var(--ink-secondary)]">L&apos;aperçu s&apos;affiche dès que le fichier est lisible.</p>
          )}
          {current?.warnings.map((issue) => (
            <p key={issue} className="text-sm text-[var(--warn)]">
              {issue}
            </p>
          ))}
          {current && current.warnings.length > 0 ? (
            <label className="flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" checked={confirm} onChange={(event) => setConfirm(event.target.checked)} />
              Je publie malgré l&apos;avertissement.
            </label>
          ) : null}
          {message ? <p className="text-sm text-ink">{message}</p> : null}
          {signedIn ? (
            <Button type="button" className="h-11 px-5" disabled={pending || invalid || needsConfirm} onClick={() => void onPublish()}>
              {pending ? "Publication…" : "Publier"}
            </Button>
          ) : (
            <Button asChild className="h-11 px-5">
              <Link href={`/auth/login?next=${encodeURIComponent(loginNext)}`}>
                Se connecter pour publier
              </Link>
            </Button>
          )}
        </section>
      </div>

      <aside className="rounded-panel border border-border bg-pane p-4 lg:sticky lg:top-20">
        <p className="text-sm font-semibold text-ink">{current ? `${current.score}/100` : "Liste"}</p>
        <ul className="mt-3 space-y-2 text-sm">
          {(current?.checklist ?? []).map((item) => (
            <li key={item.id} className={item.ok ? "text-[var(--ink-secondary)]" : "text-destructive"}>
              {item.ok ? "Prêt" : "Manque"} · {item.label}
            </li>
          ))}
          {!current ? <li className="text-[var(--ink-secondary)]">Colle un fichier pour voir ce qui manque.</li> : null}
        </ul>
        <div className="mt-4 space-y-2">
          {current?.errors.map((issue) => (
            <p key={`${issue.path}-${issue.message}`} className="text-sm text-destructive">
              {issue.message}
            </p>
          ))}
          {current?.blocked.map((issue) => (
            <p key={issue} className="text-sm text-destructive">
              {issue}
            </p>
          ))}
        </div>
      </aside>
    </div>
  );
}
