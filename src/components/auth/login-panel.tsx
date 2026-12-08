import { signIn } from "@/auth";
import { CopyInstallButton } from "@/components/agents/copy-install-button";
import { Button } from "@/components/ui/button";
import { publishMessage } from "@/lib/share-doc";

export function LoginPanel({
  configured,
  nextPath,
  callbackError,
}: {
  configured: boolean;
  nextPath: string;
  callbackError: boolean;
}) {
  const publishing = nextPath.startsWith("/publish");
  const message = publishMessage();

  async function continueWithGithub() {
    "use server";
    await signIn("github", { redirectTo: nextPath });
  }

  if (!configured) {
    return (
      <div className="mx-auto max-w-[640px] space-y-6 rounded-panel border border-border bg-pane px-6 py-10 shadow-raised">
        <h1 className="text-title-md">{publishing ? "Publier" : "Connexion bientôt disponible"}</h1>
        <p className="text-body text-[var(--ink-secondary)]">
          La connexion GitHub s&apos;active dès que l&apos;application OAuth est configurée. Le catalogue reste consultable en attendant.
        </p>
        {publishing ? (
          <>
            <ol className="space-y-3 text-sm text-ink">
              <li>1. Donne ce lien à ton agent. Il lit publier.md et écrit le fichier.</li>
              <li>2. Ouvre le lien qu&apos;il t&apos;envoie, ou colle le résultat sur Publier.</li>
              <li>3. Connecte-toi, puis publie.</li>
            </ol>
            <p className="break-all font-mono text-sm text-ink">{message}</p>
            <CopyInstallButton text={message} label="Copier le message" copiedLabel="Message copié" className="h-11" />
            <p className="text-sm text-[var(--ink-secondary)]">Colle-le à ton agent.</p>
          </>
        ) : null}
      </div>
    );
  }

  return (
    <div className="mx-auto my-10 max-w-[640px] space-y-6 rounded-panel border border-border bg-pane px-6 py-8 shadow-raised">
      <div className="space-y-2">
        <h1 className="text-title-md">{publishing ? "Publier" : "Connexion"}</h1>
        <p className="text-body text-[var(--ink-secondary)]">
          {publishing
            ? "Trois étapes. Le message se copie avant la connexion. GitHub sert seulement à enregistrer la fiche."
            : "Un compte GitHub suffit pour publier, aimer ou signaler un agent."}
        </p>
      </div>
      {publishing ? (
        <ol className="space-y-3 text-sm text-ink">
          <li>1. Donne ce lien à ton agent. Il lit publier.md et écrit le fichier.</li>
          <li>2. Ouvre le lien qu&apos;il t&apos;envoie, ou colle le résultat sur Publier.</li>
          <li>3. Connecte-toi, puis publie.</li>
        </ol>
      ) : null}
      {publishing ? (
        <div className="space-y-3">
          <p className="break-all font-mono text-sm text-ink">{message}</p>
          <CopyInstallButton text={message} label="Copier le message" copiedLabel="Message copié" className="h-11" />
          <p className="text-sm text-[var(--ink-secondary)]">Colle-le à ton agent.</p>
        </div>
      ) : null}
      {callbackError ? (
        <p className="rounded-lg border border-destructive/40 px-3 py-2 text-sm text-destructive" role="alert">
          La connexion a échoué. Réessayez.
        </p>
      ) : null}
      <form action={continueWithGithub}>
        <Button type="submit" className="w-full">
          Continuer avec GitHub
        </Button>
      </form>
    </div>
  );
}
