---
name: verification
description: Vérifier un changement dans FalucheWebApp avec les contrôles réellement disponibles pour le front, l'API et les données.
---

# Vérification du projet

Choisir les contrôles selon les fichiers touchés et rapporter les commandes exécutées avec leur résultat.

| Portée | Tests disponibles | Autres contrôles |
| --- | --- | --- |
| `web/` | Depuis `web/` : `bun run test` lance la suite `node:test` existante pour les fichiers `tests/*.test.mjs` ; Node reste requis pour ce lanceur. | Depuis `web/` : `bun run lint`, puis `bun run build` si le changement touche le code ou la configuration du front. Installer les dépendances avec `bun install --frozen-lockfile`. |
| `API/` | Depuis la racine : `python -m unittest discover -s API/tests -v`. Les tests actuels vérifient les contrats des routes et des réponses avec des résultats Neo4j simulés ; ils incluent des requêtes ASGI en mémoire. | Depuis la racine : `python -m compileall -q API`. Pour une route modifiée, compléter les cas couverts selon le comportement concerné. |
| `Database/` | Depuis la racine : `python -m unittest discover -s Database/tests -v`. Ces tests couvrent les règles du corpus publié et l'import avec un pilote simulé. | Depuis la racine : `python Database/validate_seed.py` et `python -m compileall -q Database`. Contrôler les champs, la provenance, les doublons et les références d'images concernés ; pour un import, vérifier aussi l'idempotence sur une base Neo4j jetable avant une base réelle. |
| Services ensemble | Si le contrat réseau change et qu'un environnement local est disponible, faire un essai ciblé du chemin API concerné avec les services en cours d'exécution. | `docker compose config` valide la configuration Compose. |

Rapporter séparément les tests, le lint, le build, la compilation Python, la validation du seed et la configuration Compose. Un lint, un build et une compilation Python ne sont pas des tests unitaires. Les suites Python utilisent `unittest` ; elles ne nécessitent pas `pytest`. Les tests avec Neo4j simulé ne prouvent pas le fonctionnement de l'import ou des requêtes sur un serveur réel ; signaler explicitement si cette vérification n'a pas pu être menée.

Ne pas relancer toute la batterie de contrôles sans risque concret restant. Distinguer les échecs causés par le changement des échecs préexistants ou des dépendances manquantes.
