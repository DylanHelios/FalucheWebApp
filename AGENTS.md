# Consignes du projet FalucheWebApp

Le dossier `codex/` contient les rôles et skills communs à Codex, Claude Code et Mistral Vibe. Commencer par [codex/README.md](codex/README.md) pour choisir un rôle ou un skill utile à la demande. Les noms de modèles ne sont pas fixés dans ces fichiers.

Le projet réunit `web/` (React, TypeScript, Vite, Tailwind, i18next), `API/` (FastAPI, pilote Neo4j) et `Database/` (notebooks, textes et images de référence). Garder cohérents les chemins d'API, les types front, les traductions et les requêtes Cypher quand un changement traverse ces couches.

Vérifier les changements avec les commandes pertinentes décrites dans `codex/skills/verification/SKILL.md`. Les tests du front se lancent avec `bun run test` depuis `web/` ; ceux de l'API et des données avec `python -m unittest discover -s API/tests -v` et `python -m unittest discover -s Database/tests -v` depuis la racine. Rapporter séparément les tests, le lint, le build et la compilation Python : ces trois derniers ne sont pas des tests unitaires. Pour les règles de la Faluche, consulter les sources du dépôt et indiquer la provenance et la version lorsqu'une règle est ajoutée ou modifiée. Ne déduire aucune obligation, interdiction, exception ou pratique du silence d’un code : si les sources consultées ne précisent pas un point, le présenter comme « non précisé » ou « à vérifier », sans le transformer en règle.

Utiliser les agents spécialisés seulement si l'environnement prend en charge la délégation et que la tâche justifie ce coût. Sinon, appliquer directement les mêmes rôles dans la session courante. Ne pas lancer plusieurs agents sur les mêmes fichiers en parallèle.

Pour un changement de code qui touche plusieurs fichiers, traverse plusieurs couches ou modifie un contrat de données, faire examiner l'architecture en lecture seule par `architecte-solution` avant l'implémentation. Pour une correction locale simple, cette étape n'est pas nécessaire.

Quand un agent nommé de `.vibe/agents/` est choisi ou délégué, lire le fichier `codex/agents/<nom>.md` correspondant avant d'agir : la configuration Vibe ne contient que son rôle d'aiguillage.
