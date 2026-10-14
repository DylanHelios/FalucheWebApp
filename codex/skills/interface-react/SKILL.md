---
name: interface-react
description: Modifier les pages et composants React de FalucheWebApp, leurs données locales, traductions et états d'interface.
---

# Interface React

Le front se trouve dans `web/` et utilise React, TypeScript, Vite, React Router, Tailwind, shadcn/ui et i18next.

- Chercher la page dans `web/src/pages/` et le composant partagé dans `web/src/components/` avant de créer un doublon.
- Le navigateur ne contacte pas l'API. Les catalogues et particularités viennent de `Database/seed/`, réunis par `web/src/data/local-catalogue.ts`; les illustrations locales sont intégrées par Vite.
- Vérifier les types dans `web/src/types/` et les champs réels des fichiers JSON. Réutiliser `web/src/hooks/useCatalogue.ts` pour lire les données selon la route et la langue.
- Préserver les états d'interface réellement nécessaires, le fallback image, l'accessibilité des contrôles et la navigation clavier. Ne pas ajouter de client HTTP ou de dépendance réseau pour les données du site.
- Lorsqu'un texte visible change, vérifier `web/src/locales/fr.json` et `en.json`; utiliser aussi le skill `quiz-traductions` si la tâche touche un quiz.

Pour vérifier une modification, utiliser le skill `verification`.
