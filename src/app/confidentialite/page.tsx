import type { Metadata } from "next";
import Link from "next/link";
import { legalPublisher } from "@/config/legal";
import { site } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Politique de confidentialité",
  description: `Données traitées par ${site.name} (RGPD).`,
  path: "/confidentialite",
});

const contactEmail = legalPublisher.email.trim();

export default function ConfidentialitePage() {
  return (
    <main className="mx-auto w-full max-w-[1440px] px-5 py-12 sm:px-8 lg:px-12">
      <div className="max-w-3xl">
      <h1 className="text-3xl font-semibold tracking-[-0.03em] text-ink">Politique de confidentialité</h1>
      <p className="mt-4 text-sm leading-relaxed text-[var(--ink-secondary)]">
        Cette page décrit les données que {site.name} traite réellement dans son code actuel. Dernière mise à jour :
        décembre 2025.
      </p>

      <section className="mt-10 space-y-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
        <h2 className="text-base font-semibold text-ink">Responsable du traitement</h2>
        <p>
          L&apos;éditeur du site, une personne physique agissant à titre non professionnel (voir{" "}
          <Link href="/mentions-legales" className="text-ink underline-offset-4 hover:underline">
            mentions légales
          </Link>
          ).
          {contactEmail ? (
            <>
              {" "}
              Pour exercer vos droits :{" "}
              <a href={`mailto:${contactEmail}`} className="text-ink underline-offset-4 hover:underline">
                {contactEmail}
              </a>
              .
            </>
          ) : null}
        </p>
      </section>

      <section className="mt-10 space-y-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
        <h2 className="text-base font-semibold text-ink">Données collectées</h2>
        <ul className="list-disc space-y-3 pl-5">
          <li>
            <strong className="font-medium text-ink">Connexion GitHub (Auth.js)</strong> — si vous vous connectez : identifiant
            GitHub (<span className="font-mono text-ink">providerAccountId</span>), pseudo (<span className="font-mono text-ink">login</span>
            ), nom affiché le cas échéant (<span className="font-mono text-ink">name</span>), URL d&apos;avatar (
            <span className="font-mono text-ink">avatar_url</span>). Ces éléments sont enregistrés en base (table{" "}
            <span className="font-mono text-ink">users</span>) et repris dans votre session (identifiant interne, pseudo,
            identifiant GitHub).
          </li>
          <li>
            <strong className="font-medium text-ink">Cookies et session Auth.js</strong> — cookies de session chiffrés pour
            maintenir votre connexion (stratégie JWT côté serveur). Thème clair/sombre : préférence stockée localement dans
            votre navigateur (<span className="font-mono text-ink">localStorage</span>, clé{" "}
            <span className="font-mono text-ink">agenticsfoundry-theme</span>), sans envoi au serveur.
          </li>
          <li>
            <strong className="font-medium text-ink">Copies et installs</strong> — lors d&apos;une copie ou d&apos;un accès
            install (<span className="font-mono text-ink">/i/…</span>), l&apos;adresse IP est hachée (SHA-256 avec un sel
            serveur) et stockée avec l&apos;événement de copie. Pour les liens install, une même empreinte ne compte qu&apos;une
            copie par jour et par fiche ; les autres actions de copie enregistrent aussi l&apos;empreinte sans cette limite
            quotidienne. L&apos;adresse IP brute n&apos;est pas conservée en base.
          </li>
          <li>
            <strong className="font-medium text-ink">Engagement</strong> — compteurs agrégés de copies, forks et likes par
            fiche ; likes liés à votre compte utilisateur lorsque vous êtes connecté ; vues de fiche incrémentées à chaque
            chargement de page agent.
          </li>
          <li>
            <strong className="font-medium text-ink">Contenu publié</strong> — si vous publiez une fiche : texte AGENT.md,
            métadonnées dérivées (titre, description, tags, outils, etc.), horodatages, lien vers votre profil auteur.
          </li>
          <li>
            <strong className="font-medium text-ink">Signalements</strong> — motif du signalement, fiche concernée, et votre
            identifiant utilisateur si vous êtes connecté.
          </li>
        </ul>
        <p>
          <strong className="font-medium text-ink">Mesure d&apos;audience tierce</strong> : le dépôt ne contient pas de script
          d&apos;analytics (pas de Google Analytics, Plausible, etc.). Seuls les compteurs internes ci-dessus s&apos;appliquent.
        </p>
      </section>

      <section className="mt-10 space-y-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
        <h2 className="text-base font-semibold text-ink">Finalités et bases légales</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>Fournir le catalogue, les fiches et les liens d&apos;installation — intérêt légitime / exécution du service.</li>
          <li>Authentification GitHub et publication — exécution du contrat (utilisation du compte).</li>
          <li>Compteurs de copies, likes et classements — intérêt légitime (statistiques internes, pas de profilage publicitaire).</li>
          <li>Signalements — intérêt légitime (modération).</li>
        </ul>
      </section>

      <section className="mt-10 space-y-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
        <h2 className="text-base font-semibold text-ink">Durée de conservation</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>Compte utilisateur et fiches publiées : tant qu&apos;elles existent sur le service, sauf suppression demandée.</li>
          <li>Événements de copie (<span className="font-mono text-ink">copy_events</span>) : conservés en base sans purge automatique dans le code actuel (empreinte IP hachée + horodatage).</li>
          <li>Session : durée définie par Auth.js / votre navigateur ; déconnexion supprime l&apos;usage côté client.</li>
        </ul>
      </section>

      <section className="mt-10 space-y-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
        <h2 className="text-base font-semibold text-ink">Destinataires</h2>
        <p>
          Hébergement sur Hostinger (voir mentions légales). GitHub est destinataire des données strictement nécessaires à
          l&apos;OAuth lorsque vous choisissez « Continuer avec GitHub ». Aucune revente de données.
        </p>
      </section>

      <section className="mt-10 space-y-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
        <h2 className="text-base font-semibold text-ink">Vos droits (RGPD)</h2>
        <p>
          Accès, rectification, effacement, limitation, opposition et portabilité lorsque applicable.
          {contactEmail ? (
            <>
              {" "}
              Contact :{" "}
              <a href={`mailto:${contactEmail}`} className="text-ink underline-offset-4 hover:underline">
                {contactEmail}
              </a>
              .
            </>
          ) : null}{" "}
          Vous pouvez aussi introduire une réclamation auprès de la{" "}
          <a
            href="https://www.cnil.fr/"
            className="text-ink underline-offset-4 hover:underline"
            rel="noopener noreferrer"
            target="_blank"
          >
            CNIL
          </a>
          .
        </p>
      </section>

      <section className="mt-10 space-y-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
        <h2 className="text-base font-semibold text-ink">Sécurité</h2>
        <p>
          Les secrets d&apos;API ne doivent pas être publiés dans les fiches. Les empreintes IP sont hachées ; le sel repose sur
          la variable d&apos;environnement <span className="font-mono text-ink">AUTH_SECRET</span> en production.
        </p>
      </section>
      </div>
    </main>
  );
}