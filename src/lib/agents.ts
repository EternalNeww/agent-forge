export type AgentTool = {
  name: string;
  type: "mcp" | "api" | "custom";
  description: string;
};

export type Agent = {
  slug: string;
  name: string;
  shortDescription: string;
  longDescription: string;
  useCase: string;
  models: string[];
  tools: AgentTool[];
  configUrl: string;
  author: string;
  tags: string[];
  stars: number;
  forks: number;
};

export const agents: Agent[] = [
  {
    slug: "research-agent",
    name: "Research Agent",
    shortDescription: "Agent de recherche web et synthèse de documents.",
    longDescription:
      "Cet agent effectue des recherches approfondies sur le web, extrait les informations pertinentes et génère des synthèses structurées. Idéal pour la veille et la préparation de rapports.",
    useCase: "Recherche d'informations, veille concurrentielle, synthèse de documents",
    models: ["claude-3.5-sonnet", "gpt-4o"],
    tools: [
      { name: "web_search", type: "mcp", description: "Recherche web" },
      { name: "browser", type: "mcp", description: "Navigation et extraction de pages" },
      { name: "file_writer", type: "custom", description: "Génération de rapports" },
    ],
    configUrl: "https://github.com/example/research-agent",
    author: "demo-user",
    tags: ["research", "web", "synthesis"],
    stars: 42,
    forks: 8,
  },
  {
    slug: "code-reviewer",
    name: "Code Reviewer",
    shortDescription: "Agent qui revue automatiquement les pull requests.",
    longDescription:
      "Analyse les diffs, détecte les bugs potentiels, propose des améliorations de style et vérifie les bonnes pratiques. Compatible avec GitHub et GitLab.",
    useCase: "Revue de code automatique, détection de problèmes, suggestions d'amélioration",
    models: ["claude-3.5-sonnet"],
    tools: [
      { name: "github", type: "api", description: "Accès aux PRs et issues" },
      { name: "code_analysis", type: "custom", description: "Analyse statique du code" },
    ],
    configUrl: "https://github.com/example/code-reviewer",
    author: "demo-user",
    tags: ["code", "review", "github"],
    stars: 87,
    forks: 23,
  },
  {
    slug: "customer-support",
    name: "Customer Support Agent",
    shortDescription: "Agent de support client connecté à une base de connaissances.",
    longDescription:
      "Répond aux questions fréquentes, escalade les cas complexes et met à jour les tickets. Se connecte à Zendesk, Notion et Slack.",
    useCase: "Support client 24/7, réponses FAQ, gestion de tickets",
    models: ["gpt-4o-mini", "claude-3.5-haiku"],
    tools: [
      { name: "zendesk", type: "api", description: "Gestion des tickets" },
      { name: "knowledge_base", type: "mcp", description: "Recherche dans la base de connaissances" },
      { name: "slack", type: "api", description: "Notifications et escalade" },
    ],
    configUrl: "https://github.com/example/support-agent",
    author: "demo-user",
    tags: ["support", "customer", "zendesk"],
    stars: 31,
    forks: 5,
  },
];
