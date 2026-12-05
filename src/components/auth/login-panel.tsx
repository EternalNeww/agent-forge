"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { z } from "zod";

const emailSchema = z.string().trim().email("Adresse e-mail invalide");

export function LoginPanel({
  configured,
  nextPath,
  callbackError,
}: {
  configured: boolean;
  nextPath: string;
  callbackError: boolean;
}) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(callbackError ? "La connexion a échoué. Réessayez." : null);
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);

  if (!configured) {
    return (
      <div className="mx-auto max-w-md space-y-3 px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Connexion bientôt disponible</h1>
        <p className="text-sm text-muted-foreground">
          L&apos;authentification GitHub et le lien magique par e-mail s&apos;activent dès qu&apos;un
          projet Supabase est configuré. Le catalogue reste consultable en attendant.
        </p>
      </div>
    );
  }

  async function signInWithGithub() {
    setError(null);
    setPending(true);
    try {
      const supabase = createClient();
      const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: "github",
        options: { redirectTo },
      });
      if (authError) setError(authError.message);
    } finally {
      setPending(false);
    }
  }

  async function sendMagicLink(event: FormEvent) {
    event.preventDefault();
    setError(null);
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Adresse e-mail invalide");
      return;
    }
    setPending(true);
    try {
      const supabase = createClient();
      const emailRedirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;
      const { error: authError } = await supabase.auth.signInWithOtp({
        email: parsed.data,
        options: { emailRedirectTo },
      });
      if (authError) {
        setError(authError.message);
        return;
      }
      setSent(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-6 px-4 py-16">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">Connexion</h1>
        <p className="text-sm text-muted-foreground">
          GitHub ou un lien magique par e-mail. La publication d&apos;un agent demande un compte.
        </p>
      </div>
      {error ? (
        <p className="rounded-lg border border-destructive/40 px-3 py-2 text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      <Button type="button" className="w-full" disabled={pending} onClick={() => void signInWithGithub()}>
        Continuer avec GitHub
      </Button>
      <form className="space-y-3" onSubmit={(event) => void sendMagicLink(event)}>
        <div className="space-y-2">
          <Label htmlFor="email">E-mail</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="vous@exemple.fr"
          />
        </div>
        <Button type="submit" variant="outline" className="w-full" disabled={pending}>
          Recevoir un lien magique
        </Button>
        {sent ? (
          <p className="text-sm text-muted-foreground" role="status">
            Consultez votre boîte mail pour terminer la connexion.
          </p>
        ) : null}
      </form>
    </div>
  );
}
