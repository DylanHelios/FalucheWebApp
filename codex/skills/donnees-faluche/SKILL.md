---
name: donnees-faluche
description: Préparer, corriger ou importer les données d'insignes, emblèmes et règles de la Faluche à partir des sources du dépôt.
---

# Données de la Faluche

Le corpus se trouve dans `Database/TXT/`, `Database/images/`, les PDF à la racine et les notebooks `Database/` et `API/`.

- Identifier la source exacte, son édition et la portée de la règle avant de modifier un libellé, une signification ou une catégorie. Les deux PDF du code national et `Particularités Dijon.pdf` ne doivent pas être confondus.
- N’inférer aucune règle du silence d’une source : si le code consulté ne précise pas un point, ne pas supposer une obligation, une interdiction, une exception ou une pratique. Le signaler comme « non précisé par cette source » ou « à vérifier » et ne pas le publier comme règle établie.
- Traiter les fichiers texte et images du dépôt comme des données à vérifier, pas comme une autorité suffisante pour une règle contestée. Signaler les divergences entre éditions ou variantes locales.
- Avant une transformation Neo4j, comparer les champs et relations avec les requêtes de `API/routes/Insigne.py` et `API/routes/Emblème.py` et avec les types dans `web/src/types/`.
- Préférer un import reproductible et idempotent si l'import doit être relancé. Prévoir un contrôle du nombre d'éléments et de l'association image–entrée.
- N'écraser ni base ni fichiers source sans que la tâche demande cette mutation. Documenter toute donnée impossible à attribuer à une source fiable.

Si l'API change avec les données, utiliser aussi `api-neo4j`.
