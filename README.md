# AgenticsFoundry

Plateforme pour partager et copier des builds d'agents complets : ce que l'agent fait, les modèles qu'il utilise, et les outils auxquels il est connecté.

Les agents ne sont pas exécutés ici. On publie une fiche et une config.

## Stack

- Next.js 16 (App Router) + TypeScript + Tailwind CSS + shadcn/ui
- Données : catalogue mock si `DATABASE_URL` est absent, PostgreSQL (Drizzle) sinon. Connexion GitHub via Auth.js.
- Hébergement visé : VPS Hostinger, `npm run build && npm start` sous pm2, port **3020**

## Démarrage local

Aucune variable d'environnement n'est requise.

```bash
npm install
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000). Le catalogue intégré (12 agents) sert les pages `/`, `/agents/[slug]` et le formulaire `/publish`.

`/publish` reste utilisable sans compte : la fiche se prévisualise, rien n'est enregistré. L'en-tête affiche « Connexion bientôt disponible ».

Pour viser le port du VPS en local :

```bash
PORT=3020 npm run dev
```

Production locale :

```bash
npm run build
PORT=3020 npm start
```

`next start` lit `PORT` (défaut Next.js : 3000). Sur le VPS, pm2 fixe `PORT=3020`.

## Variables d'environnement

Copier `.env.example` vers `.env`.

| Variable | Rôle |
| --- | --- |
| `DATABASE_URL` | Postgres local. Absent : catalogue mock, aucune connexion. |
| `AUTH_SECRET` | Secret Auth.js (`openssl rand -base64 32`). |
| `AUTH_GITHUB_ID` / `AUTH_GITHUB_SECRET` | OAuth App GitHub. Les trois variables activent « Continuer avec GitHub ». |
| `AUTH_URL` | URL publique, utilisée derrière nginx. |
| `AUTH_TRUST_HOST` | `true` derrière le reverse proxy. |
| `NEXT_PUBLIC_SITE_URL` | URL publique du site. Ex. `http://localhost:3020`. |
| `PORT` | Port de `next start`. `3020` sur le VPS. |

Sans `DATABASE_URL`, l'application ne tente aucune connexion et démarre sur le mock.

## PostgreSQL et GitHub

1. Créer une OAuth App : [github.com/settings/applications/new](https://github.com/settings/applications/new). Homepage URL = URL du site. Callback = `<SITE_URL>/api/auth/callback/github`.
2. Renseigner `.env.local` (ou `.env.production.local` sur le VPS), puis :

```bash
npm run db:migrate
npm run db:seed
npm run build && PORT=3020 npm start
```

`db:migrate` applique `drizzle/`. `db:seed` insère les 12 agents de démo et leurs auteurs, sans doublon si on le relance.

La publication, les likes et les signalements exigent une session dès que `DATABASE_URL` est défini. Sans session, `/publish` reste ouvert : le message à coller est visible, et le bouton Publier envoie vers `/auth/login`.

## Pages

- `/` — accueil. Le catalogue est sur `/agents` (recherche, tag, tri).
- `/agents/[slug]` — fiche AGENT.md, copie, fork, like, signalement.
- `/publish` — collage d'un fichier AGENT.md. Fork : `/publish?fork=<slug>`
- `/classement` — profils, copies, forks, likes.
- `/auth/login` — « Continuer avec GitHub » si Auth.js est configuré, sinon « Connexion bientôt disponible »

## Déploiement VPS (Hostinger)

Le script `deploy-simple.sh` reprend le flux du serveur (`/var/www/agenticsfoundry`, process pm2 `agenticsfoundry`) :

```bash
ssh tradylist
bash deploy-simple.sh
```

Étapes manuelles équivalentes :

```bash
cd /var/www/agenticsfoundry
git pull
npm install
# .env.production.local : DATABASE_URL, AUTH_SECRET, AUTH_GITHUB_ID, AUTH_GITHUB_SECRET, AUTH_URL, AUTH_TRUST_HOST
npm run db:migrate && npm run db:seed
npm run build
PORT=3020 pm2 start ecosystem.config.cjs
pm2 save
```

`ecosystem.config.cjs` lance `next start` avec `PORT` (3020 si absent). Nginx proxyfie vers ce port (Next écoute sur `127.0.0.1:3020` uniquement — les limites anti-spam utilisent `X-Real-IP` et la dernière entrée de `X-Forwarded-For`, celle ajoutée par nginx) :

```nginx
server {
    server_name agents.exemple.fr;
    location / {
        proxy_pass http://127.0.0.1:3020;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Logs : `pm2 logs agenticsfoundry`. Une install encore nommée `agent-forge` se déplace avec `bash scripts/migrate-rename-vps.sh`.

Aucun réglage propre à Vercel n'est utilisé (`output: "standalone"` n'est pas activé).

## Scripts

```bash
npm run dev     # développement
npm run build   # build de production
npm run start   # sert le build (respecte PORT)
npm run lint       # eslint
npm run db:migrate # applique drizzle/ avec DATABASE_URL
npm run db:seed    # 12 agents de démo, idempotent
npm run db:repair-redaction # répare les fiches dont des mots ont été masqués comme des ids
```

## Fichier de config

JSON ou YAML, clés snake_case ou camelCase. Exemple : `examples/agent.example.yaml`.

```yaml
name: Agent de triage
slug: agent-de-triage
short_description: Classe les messages entrants.
long_description: |
  ## Rôle
  ...
use_case: Trier une boîte support.
models:
  - gpt-4.1-mini
tools:
  - name: inbox
    type: api
    description: Lecture des messages
config_url: https://github.com/org/repo
tags:
  - support
version: 0.1.0
```

`type` vaut `mcp`, `api` ou `custom`.
