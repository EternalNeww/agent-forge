import type { AgentSeed, Profile } from "@/lib/data/types";

const lea: Profile = {
  id: "11111111-1111-4111-8111-111111111111",
  username: "lea-moreau",
  avatarUrl: null,
  githubId: "1844201",
};

const karim: Profile = {
  id: "22222222-2222-4222-8222-222222222222",
  username: "karim-benali",
  avatarUrl: null,
  githubId: "9021144",
};

const ines: Profile = {
  id: "33333333-3333-4333-8333-333333333333",
  username: "ines-laurent",
  avatarUrl: null,
  githubId: "5512098",
};

const chloe: Profile = {
  id: "44444444-4444-4444-8444-444444444444",
  username: "chloe-martin",
  avatarUrl: null,
  githubId: "3301982",
};

const hugo: Profile = {
  id: "55555555-5555-4555-8555-555555555555",
  username: "hugo-petit",
  avatarUrl: null,
  githubId: "7712450",
};

const camille: Profile = {
  id: "66666666-6666-4666-8666-666666666666",
  username: "camille-roux",
  avatarUrl: null,
  githubId: "2288110",
};

const nadia: Profile = {
  id: "77777777-7777-4777-8777-777777777777",
  username: "nadia-cherif",
  avatarUrl: null,
  githubId: "6403321",
};

const antoine: Profile = {
  id: "88888888-8888-4888-8888-888888888888",
  username: "antoine-girard",
  avatarUrl: null,
  githubId: "1192837",
};

const sarah: Profile = {
  id: "99999999-9999-4999-8999-999999999999",
  username: "sarah-cohen",
  avatarUrl: null,
  githubId: "4502193",
};

const mei: Profile = {
  id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  username: "mei-lin",
  avatarUrl: null,
  githubId: "8127745",
};

const julien: Profile = {
  id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
  username: "julien-bernard",
  avatarUrl: null,
  githubId: "2756104",
};

const researchId = "c1111111-1111-4111-8111-111111111111";

export const seedAgents: AgentSeed[] = [
  {
    id: researchId,
    slug: "research-agent",
    name: "Research Agent",
    shortDescription: "Recherche web, lecture de pages et synthèse sourcée pour une note de veille.",
    longDescription: `## Rôle

Cet agent prépare une note de recherche courte à partir d'une question ouverte. Il cherche des sources récentes, ouvre les pages les plus utiles et sépare les faits des interprétations.

## Déroulé

1. Reformuler la question et lister 3 à 5 angles.
2. Lancer une recherche web, puis ouvrir les sources primaires.
3. Extraire citations, dates et chiffres avec leur URL.
4. Rédiger une synthèse d'une page, puis une liste de points ouverts.

## Limites

- Il ne publie rien tout seul.
- Il signale les sources contradictoires au lieu de trancher.
- Les pages derrière un login sont ignorées.

## Exemple de consigne

> Prépare une note sur les usages de MCP dans les équipes support, avec cinq sources datées de 2026.`,
    useCase: "Veille, préparation de rapport et état de l'art avant une décision.",
    models: ["claude-sonnet-4.5", "gpt-4.1"],
    tools: [
      { name: "web_search", type: "mcp", description: "Recherche web et collecte de liens" },
      { name: "browser", type: "mcp", description: "Ouverture des pages et extraction du texte" },
      { name: "file_writer", type: "custom", description: "Écriture de la note au format Markdown" },
    ],
    configUrl: "https://github.com/agent-forge-examples/research-agent",
    authorId: lea.id,
    author: lea,
    tags: ["recherche", "veille", "mcp"],
    stars: 142,
    forks: 9,
    views: 3480,
    version: "1.4.0",
    parentId: null,
    parentSlug: null,
    parentName: null,
    createdAt: "2026-06-12T09:00:00.000Z",
    updatedAt: "2026-11-18T14:20:00.000Z",
  },
  {
    id: "c2222222-2222-4222-8222-222222222222",
    slug: "code-reviewer",
    name: "Code Reviewer",
    shortDescription: "Revue de pull request : bugs probables, risques et écarts de style.",
    longDescription: `## Rôle

L'agent lit le diff d'une pull request et laisse une revue priorisée. Il commence par les régressions, puis le contrat public, puis le style.

## Ce qu'il vérifie

- Erreurs de logique et cas limites manquants
- Secrets, données personnelles et permissions trop larges
- Tests absents sur le chemin modifié
- Noms et commentaires qui contredisent le code

## Format de sortie

Chaque remarque a un niveau (\`bloquant\`, \`suggestion\`, \`question\`), le fichier et une reformulation proposée. La revue se termine par un résumé de cinq lignes.

## Intégrations

GitHub fournit le diff et les commentaires. L'analyse statique reste locale au dépôt, sans exécuter le projet.`,
    useCase: "Revue de code automatique sur GitHub avant la relecture humaine.",
    models: ["claude-sonnet-4.5"],
    tools: [
      { name: "github", type: "api", description: "Lecture des pull requests, diffs et dépôt des commentaires" },
      { name: "code_analysis", type: "custom", description: "Repérage des patterns risqués dans le diff" },
    ],
    configUrl: "https://github.com/agent-forge-examples/code-reviewer",
    authorId: karim.id,
    author: karim,
    tags: ["code", "github", "qualité"],
    stars: 186,
    forks: 23,
    views: 5120,
    version: "2.1.0",
    parentId: null,
    parentSlug: null,
    parentName: null,
    createdAt: "2026-04-03T08:30:00.000Z",
    updatedAt: "2026-11-28T16:45:00.000Z",
  },
  {
    id: "c3333333-3333-4333-8333-333333333333",
    slug: "customer-support",
    name: "Customer Support Agent",
    shortDescription: "Réponses support à partir de la base de connaissances, avec escalade Slack.",
    longDescription: `## Rôle

L'agent répond aux tickets récurrents en s'appuyant sur la base Notion. Quand la confiance est basse ou que le client est mécontent, il escalade vers le canal Slack du support.

## Déroulé

1. Lire le ticket Zendesk et son historique.
2. Chercher dans la base de connaissances.
3. Proposer une réponse avec les articles utilisés.
4. Mettre à jour le ticket, ou l'assigner à un humain.

## Garde-fous

- Pas de remboursement ni de geste commercial sans validation.
- Les pièces jointes ne sont pas ouvertes si le type est inconnu.
- La réponse cite toujours l'article source.`,
    useCase: "Premier niveau de support client et tri des tickets hors FAQ.",
    models: ["gpt-4.1-mini", "claude-haiku-4.5"],
    tools: [
      { name: "zendesk", type: "api", description: "Lecture et mise à jour des tickets" },
      { name: "knowledge_base", type: "mcp", description: "Recherche dans les articles Notion" },
      { name: "slack", type: "api", description: "Escalade et notification de l'équipe" },
    ],
    configUrl: "https://github.com/agent-forge-examples/support-agent",
    authorId: ines.id,
    author: ines,
    tags: ["support", "zendesk", "slack"],
    stars: 98,
    forks: 11,
    views: 2210,
    version: "1.8.2",
    parentId: null,
    parentSlug: null,
    parentName: null,
    createdAt: "2026-05-19T11:00:00.000Z",
    updatedAt: "2026-10-30T09:10:00.000Z",
  },
  {
    id: "c4444444-4444-4444-8444-444444444444",
    slug: "veille-concurrence",
    name: "Veille concurrence",
    shortDescription: "Fork du Research Agent cadré sur les annonces produit des concurrents.",
    longDescription: `## Ce qui change par rapport au Research Agent

Le socle de recherche est le même. Cette version ajoute une grille fixe : prix, cible, intégrations, date d'annonce. Le livrable est un tableau comparatif plutôt qu'une note libre.

## Grille

| Sujet | Question |
| --- | --- |
| Offre | Qu'est-ce qui a été lancé ou modifié ? |
| Prix | Quel palier, et qu'est-ce qui est public ? |
| Distribution | Où l'annonce a-t-elle été publiée ? |

## Cadence

Prévu pour un passage le lundi. L'agent ignore les billets sans date et marque les rumeurs comme non confirmées.`,
    useCase: "Point hebdomadaire sur les lancements des concurrents directs.",
    models: ["claude-sonnet-4.5", "gemini-2.5-pro"],
    tools: [
      { name: "web_search", type: "mcp", description: "Recherche des annonces et changelogs" },
      { name: "browser", type: "mcp", description: "Lecture des pages produit" },
      { name: "sheets", type: "api", description: "Ajout d'une ligne au tableau de veille" },
    ],
    configUrl: "https://github.com/agent-forge-examples/veille-concurrence",
    authorId: lea.id,
    author: lea,
    tags: ["veille", "recherche", "produit"],
    stars: 18,
    forks: 1,
    views: 640,
    version: "1.4.1",
    parentId: researchId,
    parentSlug: "research-agent",
    parentName: "Research Agent",
    createdAt: "2026-11-22T10:00:00.000Z",
    updatedAt: "2026-12-04T08:15:00.000Z",
  },
  {
    id: "c5555555-5555-4555-8555-555555555555",
    slug: "notes-de-reunion",
    name: "Notes de réunion",
    shortDescription: "Compte-rendu à partir d'un transcript : décisions, owners et échéances.",
    longDescription: `## Rôle

À partir d'un transcript ou d'un enregistrement déjà transcrit, l'agent produit un compte-rendu que l'équipe peut coller dans Notion.

## Structure imposée

- Contexte en trois lignes
- Décisions, chacune avec un owner
- Actions ouvertes, avec une date si elle a été dite
- Sujets reportés

## Ce qu'il ne fait pas

Il n'invente pas une décision quand le transcript hésite. Ces passages restent dans « Sujets reportés ». Les prénoms ambigus sont laissés tels quels.`,
    useCase: "Transformer un transcript de réunion en compte-rendu actionnable.",
    models: ["gpt-4.1", "claude-haiku-4.5"],
    tools: [
      { name: "notion", type: "api", description: "Création de la page de compte-rendu" },
      { name: "calendar", type: "api", description: "Lecture du titre et des participants" },
      { name: "transcript_parser", type: "custom", description: "Découpage du transcript par intervenant" },
    ],
    configUrl: "https://github.com/agent-forge-examples/notes-de-reunion",
    authorId: chloe.id,
    author: chloe,
    tags: ["productivité", "notion", "réunions"],
    stars: 76,
    forks: 6,
    views: 1890,
    version: "0.9.3",
    parentId: null,
    parentSlug: null,
    parentName: null,
    createdAt: "2026-07-02T13:40:00.000Z",
    updatedAt: "2026-11-05T17:00:00.000Z",
  },
  {
    id: "c6666666-6666-4666-8666-666666666666",
    slug: "analyste-donnees",
    name: "Analyste données",
    shortDescription: "Questions métier traduites en SQL, avec un graphique et les hypothèses.",
    longDescription: `## Rôle

L'agent répond à une question chiffrée en interrogeant l'entrepôt en lecture seule. Il explique la requête, les filtres et ce que le chiffre ne dit pas.

## Déroulé

1. Reformuler la métrique et la période.
2. Inspecter le schéma via le connecteur warehouse.
3. Exécuter une requête \`SELECT\` uniquement.
4. Résumer le résultat et proposer un graphique.

## Garde-fous

Le rôle SQL n'a pas de droit d'écriture. Toute requête avec \`INSERT\`, \`UPDATE\`, \`DELETE\` ou \`DROP\` est refusée avant envoi. Les résultats de plus de 500 lignes sont agrégés.`,
    useCase: "Répondre à une question chiffrée sans ouvrir un ticket data.",
    models: ["gemini-2.5-pro", "gpt-4.1"],
    tools: [
      { name: "warehouse", type: "mcp", description: "Schéma et requêtes en lecture seule" },
      { name: "charts", type: "custom", description: "Génération d'un graphique simple" },
    ],
    configUrl: "https://github.com/agent-forge-examples/analyste-donnees",
    authorId: hugo.id,
    author: hugo,
    tags: ["données", "sql", "mcp"],
    stars: 121,
    forks: 14,
    views: 2760,
    version: "1.2.0",
    parentId: null,
    parentSlug: null,
    parentName: null,
    createdAt: "2026-03-28T07:50:00.000Z",
    updatedAt: "2026-11-12T12:30:00.000Z",
  },
  {
    id: "c7777777-7777-4777-8777-777777777777",
    slug: "redacteur-seo",
    name: "Rédacteur SEO",
    shortDescription: "Brouillon d'article à partir d'un brief, avec titres et maillage interne.",
    longDescription: `## Rôle

L'agent transforme un brief marketing en brouillon structuré. Il s'appuie sur les pages déjà publiées pour éviter les doublons et proposer des liens internes.

## Livrable

- Title et meta description
- Plan H2 / H3
- Brouillon de 800 à 1 200 mots
- Trois ancres vers des pages existantes

## Ton

Le brief fixe le public et les mots à éviter. Sans brief, l'agent s'arrête et demande ces deux éléments. Il ne publie pas dans le CMS : il prépare le brouillon.`,
    useCase: "Premier jet d'article SEO relu ensuite par l'équipe contenu.",
    models: ["claude-sonnet-4.5", "gpt-4.1-mini"],
    tools: [
      { name: "site_search", type: "mcp", description: "Recherche dans les pages déjà publiées" },
      { name: "cms_draft", type: "api", description: "Création d'un brouillon non publié" },
    ],
    configUrl: "https://github.com/agent-forge-examples/redacteur-seo",
    authorId: camille.id,
    author: camille,
    tags: ["seo", "contenu", "rédaction"],
    stars: 87,
    forks: 7,
    views: 1644,
    version: "1.0.4",
    parentId: null,
    parentSlug: null,
    parentName: null,
    createdAt: "2026-08-14T15:20:00.000Z",
    updatedAt: "2026-10-21T11:05:00.000Z",
  },
  {
    id: "c8888888-8888-4888-8888-888888888888",
    slug: "astreinte-devops",
    name: "Astreinte DevOps",
    shortDescription: "Résumé d'incident à partir des alertes, logs et du runbook.",
    longDescription: `## Rôle

Quand une alerte se déclenche, l'agent rassemble le contexte pour la personne d'astreinte : ce qui a changé, les logs utiles et le passage du runbook qui correspond.

## Déroulé

1. Lire l'alerte PagerDuty et les services cités.
2. Chercher les déploiements récents.
3. Extraire les lignes de logs autour de l'horaire.
4. Poster un point de situation dans le canal d'incident.

## Limites

L'agent ne redémarre aucun service et ne merge aucun correctif. Il prépare le diagnostic et s'arrête avant l'action en production.`,
    useCase: "Accélérer le début d'astreinte sans donner la main sur la production.",
    models: ["claude-sonnet-4.5"],
    tools: [
      { name: "pagerduty", type: "api", description: "Lecture de l'alerte et de l'horaire" },
      { name: "logs", type: "mcp", description: "Extraction des logs autour de l'incident" },
      { name: "github", type: "api", description: "Liste des déploiements récents" },
      { name: "slack", type: "api", description: "Publication du point de situation" },
    ],
    configUrl: "https://github.com/agent-forge-examples/astreinte-devops",
    authorId: nadia.id,
    author: nadia,
    tags: ["devops", "incident", "slack"],
    stars: 64,
    forks: 4,
    views: 1320,
    version: "0.7.1",
    parentId: null,
    parentSlug: null,
    parentName: null,
    createdAt: "2026-09-01T06:10:00.000Z",
    updatedAt: "2026-12-02T22:40:00.000Z",
  },
  {
    id: "c9999999-9999-4999-8999-999999999999",
    slug: "revue-juridique",
    name: "Revue de contrat",
    shortDescription: "Lecture d'un contrat et repérage des clauses qui sortent du playbook.",
    longDescription: `## Rôle

L'agent compare un contrat reçu à un playbook interne : responsabilité, données personnelles, résiliation, juridiction. Il ne remplace pas un juriste.

## Sortie

Pour chaque écart : la clause, la règle du playbook, et une reformulation possible. Les points conformes sont listés en une ligne pour ne pas noyer la relecture.

## Données

Le fichier reste dans le dossier du dossier client. L'agent ne l'envoie pas vers un outil externe autre que le modèle configuré. Les contrats types servent de référence, pas de copie automatique.`,
    useCase: "Pré-lecture des contrats fournisseurs avant la revue juridique.",
    models: ["claude-opus-4.5"],
    tools: [
      { name: "playbook", type: "mcp", description: "Recherche dans les clauses types internes" },
      { name: "doc_reader", type: "custom", description: "Extraction du texte PDF ou DOCX" },
    ],
    configUrl: "https://github.com/agent-forge-examples/revue-juridique",
    authorId: antoine.id,
    author: antoine,
    tags: ["juridique", "contrats", "documents"],
    stars: 37,
    forks: 2,
    views: 890,
    version: "0.5.0",
    parentId: null,
    parentSlug: null,
    parentName: null,
    createdAt: "2026-09-18T09:45:00.000Z",
    updatedAt: "2026-11-08T15:25:00.000Z",
  },
  {
    id: "ca111111-1111-4111-8111-111111111112",
    slug: "prospection-commerciale",
    name: "Prospection commerciale",
    shortDescription: "Prépare un brief compte et un premier message à partir du CRM.",
    longDescription: `## Rôle

Avant un appel, l'agent ouvre la fiche CRM, le site du compte et les derniers échanges. Il rend une page : contexte, hypothèse de besoin, questions à poser, brouillon de message.

## Règles

- Ne pas inventer un chiffre d'affaires ou un effectif absent des sources.
- Ne pas envoyer l'e-mail. Le brouillon reste dans le CRM.
- Signaler si la fiche n'a pas été mise à jour depuis 90 jours.

## Message

Le ton est bref, sans superlatif. Le premier paragraphe cite un fait vérifiable trouvé pendant la recherche.`,
    useCase: "Préparer un appel ou un premier e-mail sans quitter le CRM.",
    models: ["gpt-4.1", "claude-haiku-4.5"],
    tools: [
      { name: "crm", type: "api", description: "Lecture de la fiche compte et des activités" },
      { name: "web_search", type: "mcp", description: "Actualité publique récente du compte" },
    ],
    configUrl: "https://github.com/agent-forge-examples/prospection",
    authorId: sarah.id,
    author: sarah,
    tags: ["vente", "crm", "recherche"],
    stars: 54,
    forks: 5,
    views: 1475,
    version: "1.1.0",
    parentId: null,
    parentSlug: null,
    parentName: null,
    createdAt: "2026-06-27T10:15:00.000Z",
    updatedAt: "2026-10-14T08:55:00.000Z",
  },
  {
    id: "cb111111-1111-4111-8111-111111111113",
    slug: "traducteur-technique",
    name: "Traducteur technique",
    shortDescription: "Traduction FR/EN de docs produit en gardant le glossaire de l'équipe.",
    longDescription: `## Rôle

L'agent traduit une page de documentation en respectant un glossaire. Les noms de produits, les identifiants et les blocs de code ne sont pas traduits.

## Déroulé

1. Charger le glossaire (terme source, terme cible, note).
2. Traduire paragraphe par paragraphe.
3. Laisser en \`code\` les commandes, clés et noms de fichiers.
4. Signaler les termes absents du glossaire.

## Relecture

La sortie garde la structure Markdown d'origine, y compris les admonitions. Une section « À valider » liste les termes nouveaux.`,
    useCase: "Mettre à jour une doc produit dans l'autre langue sans casser le vocabulaire.",
    models: ["claude-sonnet-4.5", "gpt-4.1-mini"],
    tools: [
      { name: "glossary", type: "mcp", description: "Lecture du glossaire d'équipe" },
      { name: "docs_repo", type: "api", description: "Lecture et proposition de patch sur le dépôt de docs" },
    ],
    configUrl: "https://github.com/agent-forge-examples/traducteur-technique",
    authorId: mei.id,
    author: mei,
    tags: ["traduction", "documentation", "github"],
    stars: 41,
    forks: 3,
    views: 980,
    version: "1.3.0",
    parentId: null,
    parentSlug: null,
    parentName: null,
    createdAt: "2026-07-21T12:00:00.000Z",
    updatedAt: "2026-11-01T18:35:00.000Z",
  },
  {
    id: "cc111111-1111-4111-8111-111111111114",
    slug: "coach-budget",
    name: "Coach budget",
    shortDescription: "Classe des dépenses et prépare un point mensuel, sans initier de paiement.",
    longDescription: `## Rôle

L'agent lit un export de dépenses, les range dans les catégories de la personne et prépare un point : ce qui a bougé, les abonnements, les questions à se poser.

## Catégories

Les règles personnelles (mots-clés, commerçants) priment sur une catégorie devinée. Un mouvement ambigu reste dans « À classer ».

## Limites

Aucun virement, aucune connexion qui peut débiter un compte. L'entrée est un export CSV ou une lecture en lecture seule. Le point est un fichier, pas une action bancaire.`,
    useCase: "Préparer le point budget du mois à partir d'un export de dépenses.",
    models: ["gpt-4.1-mini"],
    tools: [
      { name: "csv_import", type: "custom", description: "Lecture de l'export CSV des opérations" },
      { name: "rules", type: "custom", description: "Application des règles de catégorisation" },
    ],
    configUrl: "https://github.com/agent-forge-examples/coach-budget",
    authorId: julien.id,
    author: julien,
    tags: ["finance", "productivité"],
    stars: 29,
    forks: 2,
    views: 740,
    version: "0.3.2",
    parentId: null,
    parentSlug: null,
    parentName: null,
    createdAt: "2026-10-02T16:30:00.000Z",
    updatedAt: "2026-11-20T09:40:00.000Z",
  },
];
