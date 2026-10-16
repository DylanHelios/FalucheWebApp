# FalucheWebApp
It's a web application about "La Faluche" to learn the code and the history


## Le projet essaie de respecter les princide de commit de : 
https://gitmoji.dev/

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
