import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { authConfigured } from "@/auth";
import { LoginPanel } from "@/components/auth/login-panel";
import { getCurrentUser } from "@/lib/auth/current-user";
import { safeNextPath } from "@/lib/auth/redirect";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "Connexion",
  description: "Connexion GitHub pour publier, aimer ou signaler un agent.",
  path: "/auth/login",
  index: false,
});

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  const nextPath = safeNextPath(params.next);
  const configured = authConfigured();

  if (configured) {
    const user = await getCurrentUser();
    if (user) redirect(nextPath);
  }

  return (
    <main className="px-4 py-16">
      <LoginPanel configured={configured} nextPath={nextPath} callbackError={Boolean(params.error)} />
    </main>
  );
}
