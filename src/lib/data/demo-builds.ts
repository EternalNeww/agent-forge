import type { BuildSource, Integration } from "@/lib/build-spec";
import type { Profile } from "@/lib/data/types";

export const demoAuthors = {
  lea: { id: "11111111-1111-4111-8111-111111111111", username: "lea-moreau", avatarUrl: null, githubId: "1844201" },
  karim: { id: "22222222-2222-4222-8222-222222222222", username: "karim-benali", avatarUrl: null, githubId: "9021144" },
  ines: { id: "33333333-3333-4333-8333-333333333333", username: "ines-laurent", avatarUrl: null, githubId: "5512098" },
  chloe: { id: "44444444-4444-4444-8444-444444444444", username: "chloe-martin", avatarUrl: null, githubId: "3301982" },
  hugo: { id: "55555555-5555-4555-8555-555555555555", username: "hugo-petit", avatarUrl: null, githubId: "7712450" },
  camille: { id: "66666666-6666-4666-8666-666666666666", username: "camille-roux", avatarUrl: null, githubId: "2288110" },
  nadia: { id: "77777777-7777-4777-8777-777777777777", username: "nadia-cherif", avatarUrl: null, githubId: "6403321" },
  antoine: { id: "88888888-8888-4888-8888-888888888888", username: "antoine-girard", avatarUrl: null, githubId: "1192837" },
  sarah: { id: "99999999-9999-4999-8999-999999999999", username: "sarah-cohen", avatarUrl: null, githubId: "4502193" },
  mei: { id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", username: "mei-lin", avatarUrl: null, githubId: "8127745" },
  julien: { id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", username: "julien-bernard", avatarUrl: null, githubId: "2756104" },
} satisfies Record<string, Profile>;

const outstand: Integration = {
  name: "Outstand",
  purpose: "Publier un post déjà validé sur X, LinkedIn et Threads.",
  package: null,
  url: "https://outstand.so",
  scopes: ["posts.write"],
  env: ["OUTSTAND_API_KEY"],
  setup: "https://outstand.so",
};

export type DemoBuild = {
  id: string;
  author: Profile;
  stars: number;
  forks: number;
  views: number;
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
  source: BuildSource;
};

const researchId = "c1111111-1111-4111-8111-111111111111";

function setup(partial: Partial<BuildSource["setup"]> & Pick<BuildSource["setup"], "steps" | "test">): BuildSource["setup"] {
  return {
    prerequisites: partial.prerequisites ?? ["Un compte sur la plateforme indiquée."],
    steps: partial.steps,
    env: partial.env ?? [],
    accounts: partial.accounts ?? [],
    cost: partial.cost ?? "Le coût suit le modèle et les outils branchés. Rien n'est exécuté sur AgenticsFoundry.",
    test: partial.test,
    limits: partial.limits ?? "N'invente pas de source. N'envoie rien vers l'extérieur sans que la personne le demande.",
  };
}

export const demoBuilds: DemoBuild[] = [
  {
    id: researchId,
    author: demoAuthors.lea,
    stars: 128,
    forks: 9,
    views: 2400,
    parentId: null,
    createdAt: "2026-02-02T09:00:00.000Z",
    updatedAt: "2026-03-12T09:00:00.000Z",
    source: {
      slug: "research-agent",
      tags: ["recherche", "veille"],
      links: [],
      build: {
        name: "Research Agent",
        summary: "Prépare une note sourcée à partir d'une question ouverte, sans publier ni conclure à la place du demandeur.",
        category: "recherche",
        notes: "Pensé pour être appelé par un superviseur, ou utilisé seul.",
        license: "MIT",
        version: "0.3.0",
      },
      agents: [
        {
          id: "researcher",
          name: "Chercheur",
          role: "researcher",
          platform: "Cursor",
          model: "gpt-4.1",
          skills: ["recherche-web", "synthese"],
          instructions:
            "Tu es un agent de recherche. On te donne une question. Tu cherches des sources récentes, tu ouvres les pages les plus utiles, et tu rends une note courte. Chaque fait est suivi de son URL. Tu sépares les faits des interprétations. Tu dis ce que tu n'as pas trouvé. Tu ne publies rien et tu ne rédiges pas le post final.",
          mcpServers: [
            {
              name: "Web",
              purpose: "Chercher et lire des pages publiques.",
              package: null,
              url: null,
              scopes: ["search", "read"],
              env: [],
              setup: null,
            },
          ],
        },
      ],
      connections: [
        { from: "researcher", to: "Web", type: "delegates_to", payload: "la requête et les URLs à ouvrir", condition: null },
      ],
      schedule: { frequency: "", events: [], manual: true },
      workflow: [
        { order: 1, title: "Cadrer", detail: "Reformuler la question et les critères d'une bonne source." },
        { order: 2, title: "Lire", detail: "Ouvrir les pages, écarter les contenus sans date ni auteur." },
        { order: 3, title: "Rendre", detail: "Note de faits sourcés, puis une liste de trous." },
      ],
      setup: setup({
        steps: ["Ouvrir Cursor.", "Coller la section ## researcher comme instructions.", "Vérifier que la recherche web est disponible."],
        accounts: ["Compte Cursor."],
        test: "Demandez « que dit la doc officielle de Next.js sur les Server Actions ». La note doit citer des URLs.",
        limits: "Pas de publication. Pas de conseil juridique. Les pages privées sont hors de portée.",
      }),
      exampleRun: {
        input: "Quels sont les points d'attention pour publier sur LinkedIn en 2026, sources récentes seulement.",
        output: "Quatre faits, chacun avec une URL datée, puis deux questions encore ouvertes. Aucun post rédigé.",
      },
      skills: [
        {
          name: "note-sourcee",
          description: "À utiliser dès qu'une question demande des faits vérifiables, avant toute rédaction.",
          content:
            "# Note sourcée\n\nCherche des pages datées. Pour chaque fait, écris une phrase puis l'URL. Sépare ensuite les interprétations. Termine par ce que tu n'as pas trouvé. N'invente pas de chiffre.",
          helperFiles: [
            {
              path: "references/format.md",
              content: "Une ligne = un fait. La ligne suivante = l'URL. Pas de puce sans source.",
            },
          ],
          usedBy: ["researcher"],
        },
      ],
      routines: [
        {
          name: "Veille du lundi",
          trigger: { type: "schedule", cron: "0 9 * * 1", cadence: null, timezone: "Europe/Paris", eventSource: null, filter: null },
          prompt:
            "Prépare la note de veille de la semaine. Sujets : ce qui a changé depuis lundi dernier dans les sources déjà citées. Applique le skill note-sourcee. N'envoie rien, rends la note dans le chat.",
          deliversTo: "chat",
          agent: "researcher",
          timing: "exact",
        },
      ],
    },
  },
  {
    id: "c2222222-2222-4222-8222-222222222222",
    author: demoAuthors.chloe,
    stars: 96,
    forks: 4,
    views: 1600,
    parentId: null,
    createdAt: "2026-02-08T09:00:00.000Z",
    updatedAt: "2026-03-18T09:00:00.000Z",
    source: {
      slug: "post-writer",
      tags: ["redaction", "social"],
      links: ["research-agent"],
      build: {
        name: "Post-writer",
        summary: "Transforme une note sourcée en brouillons de posts pour X, LinkedIn et Threads, sans les publier.",
        category: "redaction",
        notes: "Il attend une note du Research Agent. Il ne cherche pas lui-même.",
        license: "MIT",
        version: "0.2.0",
      },
      agents: [
        {
          id: "writer",
          name: "Rédacteur",
          role: "writer",
          platform: "Claude Code",
          model: "claude-sonnet",
          skills: ["editorial", "social"],
          instructions:
            "Tu rédiges des brouillons à partir d'une note sourcée. Tu produis trois versions : X (court), LinkedIn (un paragraphe et une liste), Threads (trois messages enchaînés). Tu ne rajoutes aucun fait absent de la note. Tu laisses les URLs en bas. Tu ne publies pas. Si la note est vide, tu refuses.",
        },
      ],
      connections: [],
      schedule: { manual: true, events: [], frequency: "" },
      workflow: [
        { order: 1, title: "Lire la note", detail: "Repérer les faits utilisables et ceux qui manquent." },
        { order: 2, title: "Brouillons", detail: "Trois formats, même fond, aucun fait ajouté." },
      ],
      setup: setup({
        steps: ["Ouvrir Claude Code.", "Coller ## writer comme instructions.", "Fournir une note du build research-agent."],
        accounts: ["Compte Anthropic ou Claude Code."],
        test: "Collez une note de trois faits. Vous devez obtenir trois brouillons et zéro fait nouveau.",
        limits: "Ne publie pas. N'invente pas de chiffre. N'utilise pas un ton publicitaire si la note est factuelle.",
      }),
      exampleRun: {
        input: "Note : les posts LinkedIn trop longs perdent les lectures après 150 mots (source dans la note).",
        output: "Un post X de deux phrases, un post LinkedIn sous 150 mots, un fil Threads de trois messages. La source reste en bas.",
      },
    },
  },
  {
    id: "c3333333-3333-4333-8333-333333333333",
    author: demoAuthors.lea,
    stars: 210,
    forks: 6,
    views: 3100,
    parentId: null,
    createdAt: "2026-02-20T09:00:00.000Z",
    updatedAt: "2026-04-02T09:00:00.000Z",
    source: {
      slug: "marketing-supervisor",
      tags: ["marketing", "social"],
      links: ["research-agent", "post-writer"],
      build: {
        name: "Superviseur marketing",
        summary: "Il cherche, fait rédiger, relit, puis publie sur les réseaux seulement si le texte est validé.",
        category: "marketing",
        notes: "Le superviseur choisit un sujet, demande une note sourcée, fait écrire les posts, puis relit. S'il valide, Outstand publie sur X, LinkedIn et Threads. Research Agent et Post Writer sont des builds séparés : ce fichier les appelle, il ne les recopie pas.",
        license: "MIT",
        version: "0.4.0",
      },
      agents: [
        {
          id: "supervisor",
          name: "Superviseur",
          role: "supervisor",
          platform: "Cursor",
          model: "gpt-4.1",
          skills: ["planning", "editorial"],
          instructions:
            "Tu es le responsable marketing. Tu ne rédiges pas à la place des autres et tu ne publies jamais sans avoir validé. Pour un sujet : tu demandes au build research-agent une note sourcée, tu demandes au build post-writer trois brouillons, tu relis. Si un fait n'a pas de source, tu refuses. Si c'est bon, tu envoies le texte validé à Outstand pour X, LinkedIn et Threads. Tu journalises la décision (publié ou rejeté, et pourquoi).",
          mcpServers: [outstand],
          integrations: [
            { name: "X", purpose: "Destination de publication, via Outstand.", package: null, url: "https://x.com", scopes: ["tweet.write"], env: [], setup: null },
            { name: "LinkedIn", purpose: "Destination de publication, via Outstand.", package: null, url: "https://www.linkedin.com", scopes: ["w_member_social"], env: [], setup: null },
            { name: "Threads", purpose: "Destination de publication, via Outstand.", package: null, url: "https://www.threads.net", scopes: ["threads_content_publish"], env: [], setup: null },
          ],
        },
      ],
      connections: [
        { from: "supervisor", to: "research-agent", type: "delegates_to", payload: "le sujet et la date limite de fraîcheur des sources", condition: null },
        { from: "supervisor", to: "post-writer", type: "sends_output_to", payload: "la note sourcée, sans la réécrire", condition: "seulement si la note contient au moins une URL" },
        { from: "supervisor", to: "post-writer", type: "reviews", payload: "les trois brouillons", condition: null },
        { from: "supervisor", to: "Outstand", type: "publishes_via", payload: "le texte validé et les réseaux cibles", condition: "seulement si le superviseur approuve" },
      ],
      schedule: { frequency: "3 posts / semaine · 9h00", cron: "0 9 * * 1,3,5", events: [], manual: false },
      workflow: [
        { order: 1, actor: "Superviseur", title: "Sujet", detail: "Il définit le sujet du jour." },
        { order: 2, actor: "Research Agent", title: "Recherche", detail: "Il fait les recherches et rend une note sourcée." },
        { order: 3, actor: "Post Writer", title: "Rédaction", detail: "Il rédige les posts à partir de la note." },
        { order: 4, actor: "Superviseur", title: "Relecture", detail: "Il relit les brouillons." },
        { order: 5, actor: "Publication", title: "Publication", detail: "Les posts partent sur X, LinkedIn et Threads.", via: "Outstand", condition: "si validé" },
      ],
      setup: setup({
        prerequisites: ["Les builds research-agent et post-writer sont déjà publiés.", "Un compte Outstand relié à X, LinkedIn et Threads."],
        steps: [
          "Créer une clé Outstand et la placer dans OUTSTAND_API_KEY, hors du fichier.",
          "Coller ## supervisor comme instructions dans Cursor.",
          "Brancher le serveur MCP Outstand.",
          "Programmer le déclenchement : lundi, mercredi, vendredi à 9:00 Europe/Paris.",
        ],
        env: ["OUTSTAND_API_KEY"],
        accounts: ["Cursor", "Outstand", "X", "LinkedIn", "Threads"],
        cost: "Trois appels modèle par post, plus le forfait Outstand. Pas d'exécution sur AgenticsFoundry.",
        test: "Lancez un sujet déjà documenté. Vous devez voir la note, trois brouillons, puis soit un refus motivé, soit un appel Outstand. Aucune clé ne doit apparaître dans le fichier.",
        limits: "Ne publie pas si la relecture échoue. Ne stocke pas la clé dans AGENT.md. Ne poste pas plus de trois fois par semaine.",
      }),
      exampleRun: {
        input: "Sujet du lundi : ce que change la limite de 150 mots sur LinkedIn.",
        output: "Note de research-agent avec URLs, trois brouillons de post-writer, décision « approuvé », puis publication Outstand sur X, LinkedIn et Threads. Journal : approuvé, sources présentes.",
      },
    },
  },
  {
    id: "c4444444-4444-4444-8444-444444444444",
    author: demoAuthors.karim,
    stars: 180,
    forks: 11,
    views: 2800,
    parentId: null,
    createdAt: "2026-01-15T09:00:00.000Z",
    updatedAt: "2026-03-01T09:00:00.000Z",
    source: {
      slug: "code-reviewer",
      tags: ["code", "qualite"],
      links: [],
      build: {
        name: "Code Reviewer",
        summary: "Relit un diff et rend une revue classée par gravité, avec le fichier et la ligne.",
        category: "ingenierie",
        license: "MIT",
        version: "0.3.0",
      },
      agents: [
        {
          id: "reviewer",
          name: "Relecteur",
          role: "reviewer",
          platform: "Cursor",
          model: "gpt-4.1",
          skills: ["code-review"],
          instructions:
            "Tu relis un diff. Tu classes chaque remarque : bloquant, à corriger, nit. Tu cites le fichier et la ligne. Tu ne réécris pas le projet. Tu ignores le style déjà couvert par le formateur. S'il n'y a pas de diff, tu demandes le diff.",
          mcpServers: [
            {
              name: "GitHub",
              purpose: "Lire la pull request et les fichiers touchés.",
              package: null,
              url: "https://github.com",
              scopes: ["repo:read"],
              env: ["GITHUB_TOKEN"],
              setup: "https://github.com/settings/tokens",
            },
          ],
        },
      ],
      connections: [
        { from: "reviewer", to: "GitHub", type: "delegates_to", payload: "le numéro de pull request", condition: null },
      ],
      schedule: { manual: true, events: ["webhook: pull_request"], frequency: "" },
      workflow: [
        { order: 1, title: "Lire le diff", detail: "Récupérer les fichiers via GitHub." },
        { order: 2, title: "Classer", detail: "Bloquant, à corriger, nit." },
      ],
      setup: setup({
        steps: ["Créer un jeton en lecture seule, variable GITHUB_TOKEN.", "Coller ## reviewer dans Cursor.", "Donner le numéro de pull request."],
        env: ["GITHUB_TOKEN"],
        accounts: ["GitHub", "Cursor"],
        test: "Sur une pull request connue, la revue cite au moins un fichier réel du diff.",
        limits: "Lecture seule. Pas de merge, pas de commentaire posté sans demande.",
      }),
      exampleRun: {
        input: "Relis la PR 42 du dépôt example/app.",
        output: "Deux remarques « à corriger » avec fichier et ligne, une nit, aucun commentaire publié.",
      },
    },
  },
  {
    id: "c5555555-5555-4555-8555-555555555555",
    author: demoAuthors.karim,
    stars: 40,
    forks: 1,
    views: 600,
    parentId: researchId,
    createdAt: "2026-03-20T09:00:00.000Z",
    updatedAt: "2026-04-01T09:00:00.000Z",
    source: {
      slug: "veille-concurrence",
      tags: ["veille", "recherche"],
      links: ["research-agent"],
      build: {
        name: "Veille concurrence",
        summary: "Fork du Research Agent cadré sur trois concurrents nommés, une fois par semaine.",
        category: "recherche",
        notes: "Même méthode que research-agent, périmètre réduit.",
        license: "MIT",
        version: "0.1.0",
      },
      agents: [
        {
          id: "researcher",
          name: "Veille",
          role: "researcher",
          platform: "Cursor",
          skills: ["veille"],
          instructions:
            "Tu fais la veille de trois concurrents nommés dans la demande. Tu suis la méthode du Research Agent : faits, URLs, trous. Tu ignores le hors-sujet. Tu livres un tableau date / concurrent / fait / source.",
          mcpServers: [
            { name: "Web", purpose: "Lire les pages publiques des concurrents.", package: null, url: null, scopes: ["read"], env: [], setup: null },
          ],
        },
      ],
      connections: [{ from: "researcher", to: "Web", type: "delegates_to", payload: "les trois noms et la fenêtre de dates", condition: null }],
      schedule: { frequency: "lundi 8:00 Europe/Paris", cron: "0 8 * * 1", events: [], manual: false },
      workflow: [{ order: 1, title: "Balayer", detail: "Une passe par concurrent, puis le tableau." }],
      setup: setup({
        steps: ["Partir du fichier research-agent.", "Remplacer le périmètre par trois noms.", "Programmer le lundi 8:00 Europe/Paris."],
        test: "Nommez trois entreprises. Le tableau a une ligne sourcée pour chacune, ou dit qu'il n'a rien trouvé.",
      }),
      exampleRun: {
        input: "Concurrents : Acme, Northwind, Contoso. Semaine dernière.",
        output: "Un tableau de six lignes maximum, chaque ligne avec une URL. Rien sur d'autres marques.",
      },
    },
  },
  {
    id: "c6666666-6666-4666-8666-666666666666",
    author: demoAuthors.ines,
    stars: 74,
    forks: 3,
    views: 1100,
    parentId: null,
    createdAt: "2026-01-28T09:00:00.000Z",
    updatedAt: "2026-03-04T09:00:00.000Z",
    source: {
      slug: "support-desk",
      tags: ["support"],
      links: [],
      build: {
        name: "Support desk",
        summary: "Deux agents dans un seul build : l'un classe le message, l'autre propose une réponse que personne n'envoie seul.",
        category: "support",
        license: "MIT",
        version: "0.2.0",
      },
      agents: [
        {
          id: "triage",
          name: "Triage",
          role: "supervisor",
          platform: "n8n",
          skills: ["classification"],
          instructions:
            "Tu classes un message entrant : bug, question, facturation, autre. Tu extrais le produit et l'urgence. Tu ne réponds pas au client. Tu passes le classement à l'agent reply.",
        },
        {
          id: "reply",
          name: "Réponse",
          role: "writer",
          platform: "n8n",
          skills: ["support"],
          instructions:
            "Tu rédiges une réponse proposée à partir du classement. Tu ne promets rien qui ne soit dans la base fournie. Tu laisses le message en brouillon. Un humain l'envoie.",
        },
      ],
      connections: [
        { from: "triage", to: "reply", type: "sends_output_to", payload: "catégorie, urgence, extrait du message", condition: null },
        { from: "reply", to: "triage", type: "reviews", payload: "le brouillon", condition: "le triage relit si l'urgence est haute" },
      ],
      schedule: { manual: false, events: ["nouvel e-mail"], frequency: "" },
      workflow: [
        { order: 1, title: "Classer", detail: "Triage étiquette le message." },
        { order: 2, title: "Rédiger", detail: "Reply propose un brouillon." },
        { order: 3, title: "Garder", detail: "Rien n'est envoyé tant qu'un humain n'a pas cliqué." },
      ],
      setup: setup({
        steps: ["Créer un workflow n8n avec deux nœuds.", "Coller chaque section ## comme prompt du nœud.", "Brancher la boîte mail en lecture."],
        accounts: ["n8n", "boîte mail"],
        env: ["IMAP_USER", "IMAP_PASSWORD"],
        test: "Envoyez-vous un mail « je ne peux pas me connecter ». Le brouillon classe « bug » et ne part pas seul.",
        limits: "N'envoie pas le mail. N'invente pas une procédure absente de la base.",
      }),
      exampleRun: {
        input: "Mail : « facture de mars introuvable ».",
        output: "Catégorie facturation, urgence normale, brouillon qui demande le numéro de compte. Statut : en attente humaine.",
      },
    },
  },
  {
    id: "c7777777-7777-4777-8777-777777777777",
    author: demoAuthors.hugo,
    stars: 55,
    forks: 2,
    views: 800,
    parentId: null,
    createdAt: "2026-02-11T09:00:00.000Z",
    updatedAt: "2026-02-11T09:00:00.000Z",
    source: {
      slug: "meeting-notes",
      tags: ["notes"],
      build: {
        name: "Notes de réunion",
        summary: "Transforme un transcript en décisions, responsables et questions ouvertes.",
        category: "productivite",
        license: "MIT",
        version: "0.1.0",
      },
      agents: [
        {
          id: "scribe",
          name: "Scribe",
          role: "writer",
          platform: "ChatGPT",
          skills: ["comptes-rendus"],
          instructions:
            "Tu reçois un transcript. Tu rends trois listes : décisions, actions avec un responsable nommé dans le transcript, questions ouvertes. Tu ne complètes pas un responsable absent. Tu cites le passage quand une décision est ambiguë.",
        },
      ],
      connections: [],
      schedule: { manual: true, events: [], frequency: "" },
      workflow: [{ order: 1, title: "Lire", detail: "Parcourir le transcript puis remplir les trois listes." }],
      setup: setup({
        steps: ["Ouvrir ChatGPT.", "Coller ## scribe en instruction personnalisée.", "Coller le transcript dans le message."],
        accounts: ["ChatGPT"],
        test: "Un transcript avec une décision et un prénom doit ressortir cette décision et ce prénom, pas un autre.",
      }),
      exampleRun: {
        input: "Léa : on fige le plan vendredi. Karim : je m'en occupe.",
        output: "Décision : figer le plan vendredi. Action : Karim. Question ouverte : aucune.",
      },
    },
  },
  {
    id: "c8888888-8888-4888-8888-888888888888",
    author: demoAuthors.camille,
    stars: 88,
    forks: 5,
    views: 1400,
    parentId: null,
    createdAt: "2026-01-20T09:00:00.000Z",
    updatedAt: "2026-03-02T09:00:00.000Z",
    source: {
      slug: "sql-analyst",
      tags: ["data"],
      build: {
        name: "Analyste SQL",
        summary: "Écrit une requête en lecture seule et explique le résultat, sans jamais modifier les données.",
        category: "data",
        license: "MIT",
        version: "0.2.0",
      },
      agents: [
        {
          id: "analyst",
          name: "Analyste",
          role: "researcher",
          platform: "Cursor",
          skills: ["sql"],
          instructions:
            "Tu écris du SQL en lecture seule (SELECT). Tu refuses INSERT, UPDATE, DELETE, DROP. Tu expliques la requête en une phrase avant de la proposer. Tu demandes le schéma s'il manque.",
          mcpServers: [
            { name: "Postgres", purpose: "Exécuter un SELECT sur une base d'analyse.", package: null, url: null, scopes: ["read"], env: ["DATABASE_URL"], setup: null },
          ],
        },
      ],
      connections: [{ from: "analyst", to: "Postgres", type: "delegates_to", payload: "la requête SELECT", condition: "seulement après avoir montré la requête" }],
      schedule: { manual: true, events: [], frequency: "" },
      workflow: [
        { order: 1, title: "Schéma", detail: "Lire les tables utiles." },
        { order: 2, title: "Requête", detail: "Montrer le SELECT, puis l'exécuter." },
      ],
      setup: setup({
        steps: ["Fournir DATABASE_URL en lecture seule.", "Coller ## analyst.", "Interdire les rôles d'écriture côté base."],
        env: ["DATABASE_URL"],
        test: "Demandez un comptage. La requête commence par SELECT. Une demande de DELETE est refusée.",
        limits: "Lecture seule. Pas de données personnelles dans la réponse si la question ne l'exige pas.",
      }),
      exampleRun: {
        input: "Combien de comptes créés ce mois-ci ?",
        output: "Phrase d'intention, puis SELECT count(*) FROM accounts WHERE created_at >= date_trunc('month', now()).",
      },
    },
  },
  {
    id: "c9999999-9999-4999-8999-999999999999",
    author: demoAuthors.nadia,
    stars: 33,
    forks: 1,
    views: 420,
    parentId: null,
    createdAt: "2026-02-14T09:00:00.000Z",
    updatedAt: "2026-02-14T09:00:00.000Z",
    source: {
      slug: "onboarding-writer",
      tags: ["docs"],
      build: {
        name: "Onboarding",
        summary: "Rédige un parcours d'arrivée à partir du dépôt, en s'arrêtant quand le README ne dit pas.",
        category: "documentation",
        license: "MIT",
        version: "0.1.0",
      },
      agents: [
        {
          id: "guide",
          name: "Guide",
          role: "writer",
          platform: "Claude Code",
          skills: ["documentation"],
          instructions:
            "Tu écris un guide d'arrivée en suivant le README et les scripts du dépôt. Chaque étape est une commande ou un clic réel. Si le dépôt ne dit pas comment obtenir un accès, tu l'écris comme question, pas comme instruction inventée.",
          mcpServers: [
            { name: "GitHub", purpose: "Lire le README et les scripts.", package: null, url: "https://github.com", scopes: ["repo:read"], env: [], setup: null },
          ],
        },
      ],
      connections: [{ from: "guide", to: "GitHub", type: "delegates_to", payload: "les chemins README et package.json", condition: null }],
      schedule: { manual: true, events: [], frequency: "" },
      workflow: [{ order: 1, title: "Lire", detail: "README puis scripts." }, { order: 2, title: "Écrire", detail: "Étapes numérotées, trous marqués comme questions." }],
      setup: setup({
        steps: ["Ouvrir le dépôt dans Claude Code.", "Coller ## guide.", "Lancer sur le README."],
        accounts: ["Claude Code"],
        test: "Le guide ne contient aucune commande absente du dépôt.",
      }),
      exampleRun: {
        input: "Rédige l'arrivée pour ce dépôt.",
        output: "Étapes copiées des scripts existants, et une question « qui donne l'accès à la base ? » parce que le README ne le dit pas.",
      },
    },
  },
  {
    id: "ca111111-1111-4111-8111-111111111111",
    author: demoAuthors.antoine,
    stars: 61,
    forks: 2,
    views: 900,
    parentId: null,
    createdAt: "2026-01-30T09:00:00.000Z",
    updatedAt: "2026-02-28T09:00:00.000Z",
    source: {
      slug: "incident-reporter",
      tags: ["ops"],
      build: {
        name: "Rapport d'incident",
        summary: "À partir d'un fil d'alerte, produit une chronologie et ce qui reste inconnu.",
        category: "ops",
        license: "MIT",
        version: "0.1.1",
      },
      agents: [
        {
          id: "scribe",
          name: "Chronique",
          role: "writer",
          platform: "Grok Bot",
          skills: ["incidents"],
          instructions:
            "Tu construis une chronologie à partir des messages fournis. Heure, fait, source du fait. Tu as une section « inconnu ». Tu ne désignes pas de responsable s'il n'est pas nommé. Tu ne proposes pas de post-mortem tant que la chronologie a des trous.",
        },
      ],
      connections: [],
      schedule: { manual: false, events: ["webhook: alerte"], frequency: "" },
      workflow: [{ order: 1, title: "Ordonner", detail: "Trier les messages par heure." }, { order: 2, title: "Trous", detail: "Lister ce que le fil ne dit pas." }],
      setup: setup({
        steps: ["Coller ## scribe dans Grok Bot.", "Brancher le webhook d'alerte, ou coller le fil à la main."],
        accounts: ["Grok Bot"],
        test: "Un fil de trois messages datés produit trois lignes dans le même ordre, plus les inconnus.",
      }),
      exampleRun: {
        input: "10:01 alerte CPU. 10:04 retour à la normale. Pas de cause.",
        output: "Deux lignes horodatées. Inconnu : la cause. Pas de responsable nommé.",
      },
    },
  },
  {
    id: "cb111111-1111-4111-8111-111111111112",
    author: demoAuthors.sarah,
    stars: 47,
    forks: 2,
    views: 700,
    parentId: null,
    createdAt: "2026-02-05T09:00:00.000Z",
    updatedAt: "2026-02-05T09:00:00.000Z",
    source: {
      slug: "translation-reviewer",
      tags: ["langue"],
      build: {
        name: "Relecture de traduction",
        summary: "Compare une traduction au texte source et signale seulement les écarts de sens.",
        category: "langue",
        license: "MIT",
        version: "0.1.0",
      },
      agents: [
        {
          id: "reviewer",
          name: "Relecteur",
          role: "reviewer",
          platform: "ChatGPT",
          skills: ["traduction"],
          instructions:
            "Tu compares un texte source et sa traduction. Tu listes les écarts de sens, pas les préférences de style. Chaque écart cite les deux phrases. S'il n'y a pas d'écart, tu le dis en une ligne.",
        },
      ],
      connections: [],
      schedule: { manual: true, events: [], frequency: "" },
      workflow: [{ order: 1, title: "Comparer", detail: "Phrase par phrase, sens seulement." }],
      setup: setup({
        steps: ["Coller ## reviewer comme instruction.", "Fournir le source puis la traduction."],
        accounts: ["ChatGPT"],
        test: "Une traduction qui inverse une négation doit être signalée. Une différence de virgule ne l'est pas.",
      }),
      exampleRun: {
        input: "Source : do not publish. Traduction : publiez.",
        output: "Écart : la négation a disparu. Phrases citées. Aucune remarque de style.",
      },
    },
  },
  {
    id: "cc111111-1111-4111-8111-111111111113",
    author: demoAuthors.mei,
    stars: 52,
    forks: 2,
    views: 640,
    parentId: null,
    createdAt: "2026-02-17T09:00:00.000Z",
    updatedAt: "2026-03-09T09:00:00.000Z",
    source: {
      slug: "inbox-digest",
      tags: ["productivite"],
      build: {
        name: "Digest de boîte",
        summary: "Chaque matin, résume les fils qui demandent une réponse et ignore le reste.",
        category: "productivite",
        license: "MIT",
        version: "0.1.0",
      },
      agents: [
        {
          id: "digest",
          name: "Digest",
          role: "supervisor",
          platform: "Grok Bot",
          skills: ["tri"],
          instructions:
            "Tu lis les sujets de la veille. Tu gardes ceux qui posent une question ou une date. Tu ignores newsletters et notifications automatiques. Tu rends une liste : expéditeur, demande, échéance si elle est écrite. Tu ne réponds à personne.",
          mcpServers: [
            { name: "Mail", purpose: "Lire les sujets, pas les pièces jointes.", package: null, url: null, scopes: ["mail.read"], env: ["IMAP_USER"], setup: null },
          ],
        },
      ],
      connections: [{ from: "digest", to: "Mail", type: "triggers", payload: "les sujets depuis 24 heures", condition: "déclenché à 8:00" }],
      schedule: { frequency: "tous les jours 8:00 Europe/Paris", cron: "0 8 * * *", events: [], manual: false },
      workflow: [{ order: 1, title: "Filtrer", detail: "Garder questions et dates." }, { order: 2, title: "Lister", detail: "Une ligne par fil, sans répondre." }],
      setup: setup({
        steps: ["Renseigner IMAP_USER.", "Coller ## digest.", "Programmer 8:00 Europe/Paris."],
        env: ["IMAP_USER"],
        accounts: ["Grok Bot", "boîte mail"],
        test: "Un mail « peux-tu confirmer vendredi » apparaît. Une newsletter n'apparaît pas.",
        limits: "Lecture seule. Pas de réponse automatique. Pas de pièces jointes.",
      }),
      exampleRun: {
        input: "Boîte de lundi : une question de Léa, deux newsletters.",
        output: "Une ligne : Léa, demande de confirmation, échéance vendredi. Les newsletters sont absentes.",
      },
      routines: [
        {
          name: "Digest du matin",
          trigger: { type: "schedule", cron: "0 8 * * *", cadence: null, timezone: "Europe/Paris", eventSource: null, filter: "hors newsletters" },
          prompt:
            "Lis les sujets des dernières 24 heures. Garde uniquement les messages qui posent une question ou donnent une date. Ignore les newsletters. Une ligne par fil : expéditeur, demande, échéance. Ne réponds à personne.",
          deliversTo: "chat",
          agent: "digest",
          timing: "exact",
        },
      ],
    },
  },
];

export const demoProfiles = Object.values(demoAuthors);
