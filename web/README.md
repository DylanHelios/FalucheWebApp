# Interface FalucheWebApp

Application React/TypeScript/Vite conçue pour localhost. Les pages, les quiz et les illustrations lisent les fichiers versionnés de `Database/seed/` et `Database/images/` directement dans le bundle. Le navigateur ne contacte pas FastAPI, Neo4j ni un service distant.

## Démarrage local

Depuis `web/` :

```sh
bun install --frozen-lockfile
bun run --bun dev
```

Vite écoute sur `http://127.0.0.1:3000`. Aucun fichier `.env`, serveur API ou Neo4j n'est requis pour consulter le site. L'adresse d'écoute se règle dans `vite.config.ts`.

Les données nationales et Dijon sont bilingues et embarquées à partir de `Database/seed/catalog.json` et `Database/seed/dijon.json`. Les illustrations disponibles sont chargées depuis `Database/images/`; une image absente utilise le repli visuel. Pour actualiser les données, relancer les scripts `Database/prepare_catalog.py` et `Database/prepare_dijon.py`, valider les seeds, puis redémarrer Vite.

## Contrôles

```sh
bun run test
bun run lint
bun run build
```

La suite de tests Vite utilise encore `node:test` et nécessite Node installé localement ; Bun gère les dépendances et lance les scripts. Le serveur de développement Docker utilise le runtime Bun.

## Modifier une page

Chaque URL possède un module React dans `src/pages/`. Les pages sont rangées par thème (`history/`, `actors/`, `folklore/`, etc.). Le fichier `src/routing/page-loaders.ts` associe explicitement chaque URL à son module ; `src/site-map.ts` définit les liens, les libellés et la hiérarchie du menu. Pour ajouter une page, créer son module, puis ajouter son entrée dans ces deux fichiers.

Les présentations et comportements communs vivent dans `src/components/`. Une page peut composer ces composants avec ses propres sections et illustrations. Les données de guide sont dans `src/data/`, les textes traduits dans `src/locales/`. Le test de `site-map` vérifie que chaque route possède un module distinct et que tous les modules existent.

Les fiches de source « À confirmer » restent signalées et sont exclues des quiz. Les liens vers les sections encore dépourvues de contenu documentaire mènent à une page d'attente explicite.
