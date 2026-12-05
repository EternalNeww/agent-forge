# Agent-Forge

Plateforme pour partager et découvrir des builds d'agents : ce que l'agent fait, les modèles qu'il utilise, et les outils auxquels il est connecté.

Les agents ne sont pas exécutés ici. On publie une fiche et une config.

## Stack

- Next.js 16 (App Router) + TypeScript + Tailwind CSS + shadcn/ui
- Données : catalogue mock par défaut, Supabase (Auth, Postgres, Storage) si les clés sont présentes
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
| `NEXT_PUBLIC_SUPABASE_URL` | URL du projet Supabase. Avec la clé anon, active Auth, Postgres et Storage. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clé `anon` publique (pas la clé `service_role`). |
| `NEXT_PUBLIC_SITE_URL` | URL publique du site, pour la doc d'auth. Ex. `http://localhost:3020` ou `https://agents.exemple.fr`. |
| `PORT` | Port de `next start`. `3020` sur le VPS. |

Les variables `NEXT_PUBLIC_*` sont incluses dans le build. Après les avoir renseignées, relancer `npm run build` avant `npm start`.

Sans les deux variables Supabase, l'application ne tente aucune connexion et démarre sur le mock.

## Configurer Supabase

1. Créer un projet sur [supabase.com](https://supabase.com).
2. Dans le SQL Editor, exécuter `supabase/schema.sql`.
   - Tables `profiles` et `agents` (`tools` jsonb, `tags` text[], `stars`, `forks`, `views`, `parent_id`).
   - RLS : lecture publique ; insertion et mise à jour réservées à l'auteur (`author_id = auth.uid()`).
   - Un fork est une insertion d'une copie avec `parent_id`. Un trigger incrémente `forks` sur l'agent d'origine.
   - Bucket Storage `agent-configs` (lecture publique, écriture dans le dossier de l'utilisateur).
3. Authentication → URL Configuration :
   - Site URL : `NEXT_PUBLIC_SITE_URL`
   - Redirect URLs : `http://localhost:3020/auth/callback` et `https://<domaine>/auth/callback`
4. Renseigner `.env`, puis `npm run build && PORT=3020 npm start`.

La publication exige alors une session. Sans session, `/publish` renvoie vers `/auth/login`.

### Auth GitHub

À fournir par le propriétaire du projet :

1. GitHub → Settings → Developer settings → OAuth Apps → New OAuth App.
   - Homepage URL : l'URL du site (`NEXT_PUBLIC_SITE_URL`).
   - Authorization callback URL : `https://<project-ref>.supabase.co/auth/v1/callback`
2. Copier le Client ID et le Client Secret dans Supabase → Authentication → Providers → GitHub.
3. Dans Supabase, activer aussi le provider Email (magic link). En production, configurer un SMTP : le mailer intégré de Supabase est trop limité pour un usage réel.

### Auth e-mail

Le formulaire « Recevoir un lien magique » appelle `signInWithOtp`. Le lien revient sur `/auth/callback`, qui échange le code contre une session.

## Pages

- `/` — recherche (nom, description), filtre par tag, tri populaires (étoiles) ou récents
- `/agents/[slug]` — fiche Markdown, modèles, outils (MCP, API, custom), auteur, version, étoiles, forks, vues, lien dépôt. « Copier la config » et « Forker »
- `/publish` — formulaire validé avec zod, éditeur d'outils, import JSON/YAML. Fork : `/publish?fork=<slug>`
- `/auth/login` — GitHub + lien magique si Supabase est configuré, sinon « Connexion bientôt disponible »

## Déploiement VPS (Hostinger)

Le script `deploy-simple.sh` reprend le flux du serveur (`/home/admin13/agent-forge`) :

```bash
ssh tradylist
bash deploy-simple.sh
```

Étapes manuelles équivalentes :

```bash
cd /home/admin13/agent-forge
git pull
npm install
# optionnel : cp .env.example .env && nano .env
npm run build
PORT=3020 pm2 start ecosystem.config.cjs
pm2 save
```

`ecosystem.config.cjs` lance `next start` avec `PORT` (3020 si absent). Nginx proxyfie vers ce port :

```nginx
server {
    server_name agents.exemple.fr;
    location / {
        proxy_pass http://127.0.0.1:3020;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Logs : `pm2 logs agent-forge`.

Aucun réglage propre à Vercel n'est utilisé (`output: "standalone"` n'est pas activé).

## Scripts

```bash
npm run dev     # développement
npm run build   # build de production
npm run start   # sert le build (respecte PORT)
npm run lint    # eslint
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
