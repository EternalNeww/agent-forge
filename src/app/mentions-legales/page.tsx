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

const companyFields: { key: keyof typeof legalPublisher.company; label: string }[] = [
  { key: "name", label: "Nom ou raison sociale" },
  { key: "status", label: "Statut" },
  { key: "address", label: "Adresse" },
  { key: "siret", label: "SIRET" },
];

export default function MentionsLegalesPage() {
  const email = legalPublisher.email.trim();
  const filledCompany = companyFields.filter(({ key }) => legalPublisher.company[key].trim().length > 0);

  return (
    <main className="mx-auto w-full max-w-[1440px] px-5 py-12 sm:px-8 lg:px-12">
      <div className="max-w-3xl">
      <h1 className="text-3xl font-semibold tracking-[-0.03em] text-ink">Mentions légales</h1>
      <p className="mt-2 text-sm text-[var(--ink-secondary)]">
        Site :{" "}
        <Link href="/" className="text-ink underline-offset-4 hover:underline">
          {site.name}
        </Link>
      </p>

      <section className="mt-10 space-y-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
        <h2 className="text-base font-semibold text-ink">Éditeur du site</h2>
        {legalPublisher.mode === "particulier" ? (
          <p>
            {site.name} est publié par une personne physique agissant à titre non professionnel, qui a choisi de
            demeurer dans l&apos;anonymat conformément à l&apos;article 6, III, 2° de la loi n° 2004-575 du 21 juin 2004
            pour la confiance dans l&apos;économie numérique (LCEN). Ses coordonnées d&apos;identification sont communiquées à
            l&apos;hébergeur et peuvent être transmises aux autorités compétentes sur réquisition.
          </p>
        ) : (
          <dl className="space-y-2">
            {filledCompany.map(({ key, label }) => (
              <div key={key}>
                <dt className="font-medium text-ink">{label}</dt>
                <dd>{legalPublisher.company[key]}</dd>
              </div>
            ))}
          </dl>
        )}
        {email ? (
          <p>
            Contact :{" "}
            <a href={`mailto:${email}`} className="text-ink underline-offset-4 hover:underline">
              {email}
            </a>
          </p>
        ) : null}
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
          Les fiches publiées par les utilisateurs restent la propriété de leurs auteurs. Le nom {site.name} et
          l&apos;interface du site sont protégés par le droit d&apos;auteur.
        </p>
      </section>

      <section className="mt-10 space-y-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
        <h2 className="text-base font-semibold text-ink">Responsabilité</h2>
        <p>
          L&apos;éditeur ne contrôle pas le contenu des fiches publiées par les tiers et ne peut être tenu responsable de
          leur exactitude ou de leur usage. Les signalements sont examinés dans la mesure du possible.
        </p>
      </section>
      </div>
    </main>
  );
}