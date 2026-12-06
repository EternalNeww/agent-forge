# 47 builds Grok Bot (données pour le seed)

Ces fichiers remplacent, côté données, la moitié des fiches publiques du Bot Marketplace. Ils n’ont **pas** encore été branchés au seed : `src/lib/db/seed.ts` charge toujours `demoBuilds` dans `src/lib/data/demo-builds.ts`. Ne pas supprimer les seeds existants ici. Un agent code peut les relier.

## Fichiers

- `authors.json` — 27 auteurs. `name` et `username` sont le nom et le handle réels. `githubId` vaut `marketplace:<username>` (pas un vrai id GitHub, pour ne pas en inventer). `id` est un UUID v5 stable. `avatarUrl` pointe vers l’image publique du créateur.
- `index.json` — les 47 builds, le top 10, l’auteur, le score de validation (tous à 100, 0 erreur), le chemin du fichier.
- `builds/<slug>.md` — un `AGENT.md` format `agent-forge/v1.1` par build. `parseBuild()` / `reviewAgentFile()` du repo les acceptent tous.

## Brancher le seed

Pour chaque entrée de `index.json` :

1. Upsert l’auteur depuis `authors.json` (`users.githubId` unique).
2. Lire `builds/<slug>.md`, le passer à `parseBuild` (comme le seed le fait déjà via `renderBuild` + `parseBuild`).
3. Insérer / mettre à jour l’agent avec `authorId`, `content` = le fichier brut, et les champs déjà remplis par le seed actuel (`skills`, `routines`, `setup`, etc.).
4. Laisser les 12 demos en place, ou les retirer seulement si le produit le demande. Ces 47 slugs ne collisionnent pas avec les slugs demo.

Compteurs copies / likes / vues : non fournis (mettre 0, ou une politique plus tard). Ne pas inventer d’engagement.

## Écarts de schéma à connaître

- **Skill `content`** : le schéma zod exige un `content` non vide (« SKILL.md en entier »). Le corps public n’était qu’une description « Use when… ». Chaque skill reprend cette description, titrée, et une ligne `content: partial`. Aucune étape inventée.
- **Routines `schedule` sans cron** : `readRoutines` refuse `trigger.type: schedule` sans `trigger.cron`. Aucun cron n’a été inventé. Quand la fiche donnait seulement une cadence en prose (« Twice each weekday », « Every Friday »), la routine est en `trigger.type: manual`, avec cette prose dans `prompt`. Les 2 crons réellement publiés (sur dr eggbot) sont seuls en `type: schedule`.
- **`example_run` et `setup.test`** sont exigés (≥ 8 caractères) pour passer le validateur. Ce ne sont pas des transcripts capturés : ils décrivent le premier échange attendu (présentation + connecteurs, sans envoi).
- **`license`** : `null` (licence d’origine inconnue). Ne pas la remplacer par MIT.
- **Connecteurs** : listés dans `integrations` (apps Grok Bot avec URL `/marketplace/connector/…`) ou `mcp_servers` (plugins sans page connecteur, ex. pstack). `env: []` — pas de nom de secret connu. À reconnecter dans Grok Bot après copie.
- **Instructions** : les notes publiques « What it already knows », clairement présentées comme telles. Le prompt système complet n’était pas public.
- **`frank`** : une alerte (pas un blocage) : aucune skill publique, liste volontairement vide.
- **Liens** vers les fiches d’origine : volontairement absents (`links: []`).

## Top 10 (complétude)

stalk-bot, sell-bot, account-book, mr-toms, fuse, import-bot, customer-stories, event-request-desk, call-follow-ups, sequencer.
