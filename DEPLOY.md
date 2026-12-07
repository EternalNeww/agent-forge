# Mettre AgenticsFoundry en ligne

Le nom du site se change à un seul endroit : `name` dans `src/config/site.ts`.

VPS : `147.79.118.249`. L'application écoute sur `127.0.0.1:3020` via pm2 (Node 20). PostgreSQL 15 tourne sur la même machine : rôle et base `agentforge`, `127.0.0.1:5432`.

## Checklist

1. Acheter le domaine.
2. DNS : un enregistrement A vers `147.79.118.249`.
3. Créer une OAuth App GitHub : [https://github.com/settings/applications/new](https://github.com/settings/applications/new)
   - Homepage URL : l'URL du site (`https://VOTRE_DOMAINE`)
   - Authorization callback URL : `https://VOTRE_DOMAINE/api/auth/callback/github`
4. Sur le serveur, dans le fichier d'environnement de l'app (`/var/www/agent-forge/.env.production.local`, ou `.env.production.local` à la racine du dossier servi par pm2). `DATABASE_URL` y est déjà. Ajouter :

```bash
AUTH_SECRET=$(openssl rand -base64 32)
AUTH_GITHUB_ID=CLIENT_ID_GITHUB
AUTH_GITHUB_SECRET=CLIENT_SECRET_GITHUB
AUTH_URL=https://VOTRE_DOMAINE
AUTH_TRUST_HOST=true
NEXT_PUBLIC_SITE_URL=https://VOTRE_DOMAINE
PORT=3020
```

5. Appliquer le schéma (y compris la migration des builds) et les 12 fiches de démo. Les scripts lisent `DATABASE_URL` dans l'environnement, puis dans `.env.production.local`. Relancer le seed met à jour les fiches sans doubler les compteurs :

```bash
npm install
npm run db:migrate
npm run db:seed
```

6. Construire et relancer :

```bash
npm run build
pm2 restart agent-forge || PORT=3020 pm2 start ecosystem.config.cjs
pm2 save
```

7. Brancher le domaine (sudo, ne touche pas les autres sites Nginx) :

```bash
sudo bash scripts/setup-domain.sh VOTRE_DOMAINE vous@exemple.com
```

Le script écrit `/etc/nginx/sites-available/VOTRE_DOMAINE`, crée le lien dans `sites-enabled`, lance `nginx -t`, recharge Nginx, puis `certbot --nginx`.

## Vérifier

- `https://VOTRE_DOMAINE` affiche l'accueil, avec les 12 agents de démo après le seed.
- `https://VOTRE_DOMAINE/agents` liste le catalogue.
- « Continuer avec GitHub » revient sur `/api/auth/callback/github`, puis crée l'utilisateur dans `users`.
