---
format: agenticsfoundry/v1
slug: mon-build
tags:
  - exemple
links: []
build:
  name: Mon build
  summary: Ce que le système fait, pour qui, en une ou deux phrases.
  category: general
  notes: Ce que vous avez appris en le faisant tourner.
  license: MIT
  version: 0.1.0
agents:
  - id: principal
    name: Principal
    role: supervisor
    platform: Cursor
    model: ''
    skills:
      - redaction
    mcp_servers:
      - name: Recherche
        purpose: Lire des pages publiques.
        package: null
        url: null
        scopes:
          - read
        env:
          - SEARCH_API_KEY
        setup: https://example.com/search
    integrations: none
connections:
  - from: principal
    to: Recherche
    type: delegates_to
    payload: la question et le format de note attendu
    condition: null
triggers:
  schedule: ''
  cron: ''
  events: []
  manual: true
workflow:
  - order: 1
    title: Lire la demande
    detail: Le superviseur reformule la tâche avant d'agir.
setup:
  prerequisites:
    - Un compte sur la plateforme choisie.
  steps:
    - Créer le projet.
    - Renseigner SEARCH_API_KEY.
    - Coller ce fichier comme instructions.
  env:
    - SEARCH_API_KEY
  accounts:
    - Compte de la plateforme.
  cost: Le coût suit le modèle choisi.
  test: Posez une question factuelle. La réponse cite une source ouverte dans la session.
  limits: Ne publie pas et n'écrit pas hors de la session.
example_run:
  input: Résume en cinq lignes la page d'accueil de example.com.
  output: Cinq lignes, chacune suivie de l'URL lue. Aucun fait ajouté.
---

## principal

Tu es l'agent principal. Tu lis la demande, tu décides s'il faut déléguer, et tu rends un résultat vérifiable. Tu ne publies rien sans accord explicite. Tu n'inventes pas de source.
