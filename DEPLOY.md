# Mettre Agent-Forge en ligne

Le nom du site se change à un seul endroit : `name` dans `src/config/site.ts`.

VPS : `147.79.118.249`. L'application écoute sur `127.0.0.1:3020` via pm2.

## Checklist

1. Acheter le domaine.
2. DNS : un enregistrement A vers `147.79.118.249`.
3. Créer un projet Supabase.
4. Dans le SQL Editor, exécuter `supabase/schema.sql`.
5. GitHub → OAuth App.
   - Homepage : `https://VOTRE_DOMAINE`
   - Authorization callback URL : `https://VOTRE_PROJECT.supabase.co/auth/v1/callback`
   - Coller Client ID et secret dans Supabase → Authentication → GitHub.
6. Supabase → Authentication → URL configuration.
   - Site URL : `https://VOTRE_DOMAINE`
   - Redirect : `https://VOTRE_DOMAINE/auth/callback`
7. Sur le serveur, dans le dossier de l'app :

```bash
cp .env.example .env.production
```

Remplir :

```bash
NEXT_PUBLIC_SUPABASE_URL=https://VOTRE_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=VOTRE_CLE_ANON
NEXT_PUBLIC_SITE_URL=https://VOTRE_DOMAINE
PORT=3020
```

8. Construire et relancer :

```bash
npm install
npm run build
pm2 restart agent-forge || pm2 start ecosystem.config.cjs
pm2 save
```

9. Brancher le domaine (sudo, ne touche pas les autres sites Nginx) :

```bash
sudo bash scripts/setup-domain.sh VOTRE_DOMAINE vous@exemple.com
```

Le script écrit `/etc/nginx/sites-available/VOTRE_DOMAINE`, crée le lien dans `sites-enabled`, lance `nginx -t`, recharge Nginx, puis `certbot --nginx`.

## Vérifier

- `https://VOTRE_DOMAINE` affiche l'accueil.
- `https://VOTRE_DOMAINE/agents` liste le catalogue.
- La connexion GitHub revient sur `/auth/callback`.
