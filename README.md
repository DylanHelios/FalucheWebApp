# FalucheWebApp

Application React/TypeScript/Vite locale pour consulter le code national de la Faluche, les emblèmes, les insignes, les particularités de Dijon et les quiz. Le site lit directement les graines JSON et les images du dépôt. Il fonctionne sans contacter l'API ni Neo4j.

## Démarrage

### Notamment avec l'extension suivante pour les commits : 
https://marketplace.visualstudio.com/items?itemName=vivaxy.vscode-conventional-commits

## Démarrage avec Docker

```bash
cp .env.exemple .env   # puis ajuster les valeurs si besoin
docker compose up -d --build
```

Ça démarre 4 services :
- `neo4j` : la base de données graphe
- `db-seed` : **importe automatiquement** toutes les données (Faluche, Insignes,
  Rubans, Emblèmes, etc.) dans Neo4j dès que celui-ci est prêt (healthcheck),
  puis s'arrête (exit 0). Plus besoin de lancer le notebook `Neo4J.ipynb` à la
  main : c'est fait tout seul à la création du conteneur.
  Cet import est **idempotent** : si la base contient déjà des données, il ne
  fait rien. Pour forcer un hard reset + réimport complet, mettre
  `FORCE_REIMPORT=true` dans `.env` puis relancer
  `docker compose up -d --build db-seed`.
- `fastapi` : l'API, qui attend que `db-seed` ait terminé avant de démarrer
- `web` : le frontend

Le notebook `Database/Neo4J.ipynb` reste disponible pour le développement /
l'exploration manuelle des données, mais le script utilisé réellement par
Docker est `Database/import_data.py` (converti et rendu idempotent à partir
du notebook).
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
