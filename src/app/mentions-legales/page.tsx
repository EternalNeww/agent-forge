import type { Metadata } from "next";
import Link from "next/link";
import { legalHost, legalPublisher } from "@/config/legal";
import { site } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Mentions légales",
  description: `Mentions légales du site ${site.name}.`,
  path: "/mentions-legales",
});

const publisherFields: { key: keyof typeof legalPublisher; label: string }[] = [
  { key: "name", label: "Nom" },
  { key: "status", label: "Statut" },
  { key: "address", label: "Adresse" },
  { key: "email", label: "Courriel" },
  { key: "siret", label: "SIRET" },
];

export default function MentionsLegalesPage() {
  const filled = publisherFields.filter(({ key }) => legalPublisher[key].trim().length > 0);

  return (
    <main className="mx-auto w-full max-w-[720px] px-5 py-12 sm:px-8">
      <h1 className="text-3xl font-semibold tracking-[-0.03em] text-ink">Mentions légales</h1>
      <p className="mt-2 text-sm text-[var(--ink-secondary)]">
        Site :{" "}
        <Link href="/" className="text-ink underline-offset-4 hover:underline">
          {site.name}
        </Link>
      </p>

      <section className="mt-10 space-y-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
        <h2 className="text-base font-semibold text-ink">Éditeur du site</h2>
        {filled.length === 0 ? (
          <p>Les coordonnées de l&apos;éditeur seront publiées ici lorsqu&apos;elles seront renseignées.</p>
        ) : (
          <dl className="space-y-2">
            {filled.map(({ key, label }) => (
              <div key={key}>
                <dt className="font-medium text-ink">{label}</dt>
                <dd>{legalPublisher[key]}</dd>
              </div>
            ))}
          </dl>
        )}
      </section>

      <section className="mt-10 space-y-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
        <h2 className="text-base font-semibold text-ink">Hébergeur</h2>
        <p>
          {legalHost.name}
          <br />
          {legalHost.address}
          <br />
          <a href={legalHost.url} className="text-ink underline-offset-4 hover:underline">
            {legalHost.url.replace(/^https?:\/\//, "")}
          </a>
        </p>
      </section>

      <section className="mt-10 space-y-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
        <h2 className="text-base font-semibold text-ink">Propriété intellectuelle</h2>
        <p>
          Les fiches d&apos;agents publiées sur {site.name} restent la propriété de leurs auteurs, sous la licence
          indiquée sur chaque fiche le cas échéant. La structure du site, sa marque et ses textes d&apos;interface sont
          protégés par le droit d&apos;auteur.
        </p>
      </section>

      <section className="mt-10 space-y-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
        <h2 className="text-base font-semibold text-ink">Contact</h2>
        <p>
          Pour toute question relative au site, utilisez le courriel de contact de l&apos;éditeur lorsqu&apos;il est
          indiqué ci-dessus, ou la page{" "}
          <Link href="/confidentialite" className="text-ink underline-offset-4 hover:underline">
            Confidentialité
          </Link>{" "}
          pour exercer vos droits sur vos données.
        </p>
      </section>
    </main>
  );
}