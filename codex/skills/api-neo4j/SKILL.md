---
name: api-neo4j
description: Ajouter ou modifier une route FastAPI de FalucheWebApp ou une requête Neo4j utilisée par l'API.
---

# API FastAPI et Neo4j

L'API est dans `API/`. `main.py` inclut les routeurs de `API/routes/`; `database/ConnectionNeo4J.py` ouvre les sessions Neo4j et renvoie des dictionnaires issus des enregistrements.

- Conserver le préfixe `/api` et vérifier les consommateurs dans `web/src/services/` et `web/src/pages/` avant de changer une route ou sa réponse.
- Utiliser des paramètres Cypher pour les valeurs issues de la requête HTTP. Ne pas interpoler ces valeurs dans la chaîne Cypher.
- Garder distincts les cas « aucun résultat », erreur de base et entrée invalide si la fonctionnalité dépend de cette distinction.
- Pour une nouvelle réponse, décrire explicitement les champs ou ajouter un schéma approprié, puis ajuster les types TypeScript consommateurs.
- Pour les changements de connexion ou de conteneur, regarder `.env.exemple`, `docker-compose.yml` et `API/Dockerfile`. Ne jamais introduire de secret dans un fichier versionné.

Utiliser `verification` pour les contrôles et `donnees-faluche` si les nœuds ou relations changent.
