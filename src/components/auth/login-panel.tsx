import { signIn } from "@/auth";
import { Button } from "@/components/ui/button";

export function LoginPanel({
  configured,
  nextPath,
  callbackError,
}: {
  configured: boolean;
  nextPath: string;
  callbackError: boolean;
}) {
  if (!configured) {
    return (
      <div className="mx-auto max-w-[440px] rounded-panel border border-border bg-pane px-6 py-10 text-center shadow-raised">
        <h1 className="text-title-md">Connexion bientôt disponible</h1>
        <p className="mt-2 text-body text-[var(--ink-secondary)]">
          La connexion GitHub s&apos;active dès que l&apos;application OAuth est configurée. Le catalogue reste consultable en attendant.
        </p>
      </div>
    );
  }

  async function continueWithGithub() {
    "use server";
    await signIn("github", { redirectTo: nextPath });
  }

  return (
    <div className="mx-auto my-10 max-w-[440px] space-y-6 rounded-panel border border-border bg-pane px-6 py-8 shadow-raised">
      <div className="space-y-2">
        <h1 className="text-title-md">Connexion</h1>
        <p className="text-body text-[var(--ink-secondary)]">
          Un compte GitHub suffit pour publier, aimer ou signaler un agent.
        </p>
      </div>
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
