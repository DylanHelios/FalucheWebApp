---
name: quiz-traductions
description: Modifier les quiz, réponses, questions ou libellés traduits français et anglais de FalucheWebApp.
---

# Quiz et traductions

Les quiz sont dans `web/src/pages/quiz/`, les traductions dans `web/src/locales/fr.json` et `en.json`, et l'initialisation i18next dans `web/src/i18n.ts`.

- Repérer si le quiz utilise des données d'API ou des textes statiques avant de changer une question ou une réponse.
- Garder les clés de traduction cohérentes entre `fr.json` et `en.json`; conserver les variables d'interpolation et la structure des valeurs.
- Pour les noms propres et les règles de la Faluche, vérifier la source française dans le corpus avant d'écrire la version anglaise. Ne pas transformer une variante locale en règle nationale.
- Vérifier les cas de liste vide, chargement, question finale, score et redémarrage quand la logique du quiz est modifiée.

Après le changement, utiliser `verification` pour les contrôles pertinents.
