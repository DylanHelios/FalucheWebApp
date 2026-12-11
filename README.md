# FalucheWebApp

Application React/TypeScript/Vite locale pour consulter le code national de la Faluche, les emblèmes, les insignes, les particularités de Dijon et les quiz. Le site lit directement les graines JSON et les images du dépôt. Il fonctionne sans contacter l'API ni Neo4j.

### Commits

Extension VS Code conseillée pour des commits conventionnels : https://marketplace.visualstudio.com/items?itemName=vivaxy.vscode-conventional-commits

## Docker : local et serveur avec le même dépôt

```bash
cp .env.exemple .env   # puis ajuster si besoin
docker compose up -d --build
```

Tout se règle dans `.env`, sans toucher aux fichiers versionnés :

| Variable | Local (défaut) | Serveur |
|---|---|---|
| `COMPOSE_PROFILES` | `dev` (Vite, rechargement à chaud) | `prod` (build Node + `vite preview`) |
| `BIND_ADDRESS` | `127.0.0.1` | `0.0.0.0` (pour le proxy) |
| `FASTAPI_PORT` / `FRONTEND_PORT` | `8082` / `3003` | idem, modifiables |
| `FALUCHE_ALLOWED_HOSTS` | vide | hôtes en plus de `quizz.afreb.fr`, `.ngrok.io`… |
| `FORCE_REIMPORT` | `false` | `true` une fois pour forcer le réimport Neo4j |

Le service `db-seed` importe `Database/seed/*.json` dans Neo4j au démarrage ; il est idempotent et se rejoue seul quand ces JSON changent. Le build `prod` exécute `tsc -b && vite build`.

## Démarrage

### Notamment avec l'extension suivante pour les commits : 
https://marketplace.visualstudio.com/items?itemName=vivaxy.vscode-conventional-commits

## Démarrage avec Docker

```bash
cp .env.exemple .env   # puis ajuster les valeurs si besoin
docker compose up -d --build
```

Ça démarre 4 services (ports inchangés : web 3003, API 8082, Neo4j 7474/7687 en local) :
- `neo4j` : la base de données graphe
- `db-seed` : **importe automatiquement** au premier lancement les données du site
  (`Database/seed/catalog.json` -> `CatalogueItem`, `Database/seed/dijon.json` -> `LocalRule`)
  dans Neo4j dès que celui-ci est prêt, puis s'arrête (exit 0). L'import est
  **idempotent** : si la base est déjà à jour, il ne fait rien ; si les JSON ont
  changé (git pull + rebuild), il se rejoue tout seul sans toucher aux nœuds
  historiques. `FORCE_REIMPORT=true` dans `.env` force le réimport, puis
  `docker compose up -d --build db-seed`. `IMPORT_LEGACY_GRAPH=true` importe en
  plus le graphe historique du notebook (`import_data.py`, inutile pour l'API ;
  avec `FORCE_REIMPORT=true` il réinitialise toute la base).
- `fastapi` : l'API, qui attend la fin de `db-seed` avant de démarrer ; les images
  sont servies depuis `Database/images` (monté en lecture seule)
- `web` : le frontend, construit depuis la racine du dépôt (il embarque les seeds
  et les images au build)

Si le volume `neo4j_data` existe déjà avec un autre mot de passe que `.env`,
`db-seed` s'arrête avec un message explicite : `docker compose down -v` (efface
les données Neo4j) puis relancer.

Depuis `web/` :

```sh
bun install --frozen-lockfile
bun run --bun dev
```

Ouvrir [http://127.0.0.1:3000](http://127.0.0.1:3000). Le serveur Vite écoute uniquement sur localhost. Aucun `.env`, FastAPI, Neo4j ou Docker n'est requis pour utiliser le site.

## Sources et données

Le [code national 137 (2025)](Code%20national%20137%20%5BFinal%5D.pdf) est la référence actuelle. `Database/seed/catalog.json` contient les fiches nationales; `Database/seed/dijon.json` contient les particularités locales issues du document mis à jour le 15/10/2025. Les pages importent ces données et les illustrations sous `Database/images/` au build. `Database/README.md` décrit la provenance et la validation.

Pour actualiser les graines, depuis la racine :

```sh
python Database/prepare_catalog.py
python Database/prepare_dijon.py
python Database/validate_seed.py
python -m unittest discover -s Database/tests -v
```

Puis redémarrer Vite afin de recharger les fichiers embarqués. Les parties API/Neo4j du dépôt sont indépendantes et ne sont pas utilisées par le site.

## Vérifications

Dans `web/` : `bun run test` (suite `node:test`), `bun run lint`, `bun run build`.

## Rôles et skills Codex

Les rôles et skills communs à Codex, Claude Code et Mistral Vibe sont décrits dans [codex/README.md](codex/README.md).
