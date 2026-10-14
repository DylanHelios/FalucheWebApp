# Données publiées

`seed/catalog.json` est le catalogue national affiché par le site ; `seed/dijon.json` contient les particularités locales. Le code national du **137e anniversaire (2025)** est la référence courante. Le code 136 et les TXT servent d'inventaire historique à confronter au 137. Les règles de Dijon proviennent de *Particularités Dijon*, version du **15/10/2025**, et ne modifient jamais les fiches nationales.

Le seed validé contient actuellement **162 fiches nationales** (dont 13 insignes historiques) et **130 règles dijonnaises**. Les entrées dont l'illustration est absente conservent `image_path: null`; la référence `Drapeau de pays.png` du TXT ne correspond à aucun fichier local. Les autres images de fiches ajoutées au 137 sont liées lorsqu'un visuel correspondant existe.

Les fiches portent un identifiant stable, des champs `*_fr` et `*_en`, une catégorie, une image facultative et une provenance (`source_document`, `source_edition`, `source_article` ou `source_page`, `source_scope`, `source_status`). Le statut `conflict` signale une contradiction du code 137 entre son corps et son annexe ; ces fiches restent visibles avec la mention « À confirmer » et sont exclues des quiz. C'est notamment le cas du Pendu, du Sphinx, du Bacchus troué, des Ciseaux, de l'Épi de blé et des parapluies. Le statut `historical` distingue les 13 fiches de l'annexe 4 §3 des insignes courants et les exclut également des quiz. L'Abeille de cursus (article VII) et l'Abeille associative (article VIII / annexe 4) sont deux fiches distinctes, avec des usages et des modalités différents. Le statut `review` conserve la mention « À revoir » du document dijonnais. La Chouette figure uniquement dans la rubrique historique. Pour LAS et PASS, l'article VII, note 2, décrit plusieurs états du cursus ; leur matière et leur couleur sont donc variables dans le catalogue.

Les champs `iconography_fr`, `iconography_en` et `iconography_source` séparent les observations sur l'apparence des règles de port et d'attribution du code 137. Le rapprochement de « Bacchus troué » avec Gambrinus est présenté avec sa limite : le mémoire de Manuel Ségura (1994) identifie le Bacchus, sans nommer explicitement sa variante trouée. Le même mémoire appelle l'animal « chameau » un dromadaire. Les autres observations proviennent de *Transmission-falucharde.pdf*, p. 33 imprimée / 34 physique (édition non précisée).

## Génération et contrôle

Depuis la racine du dépôt :

```sh
python Database/prepare_catalog.py
python Database/prepare_dijon.py
python Database/validate_seed.py
python -m unittest discover -s Database/tests -v
```

La préparation de Dijon requiert `pdftotext`. Les JSON sont conservés dans le dépôt pour que l'application n'ait pas besoin de cet outil à l'exécution. Les images sont référencées par chemin relatif sous `Database/images/` ; une référence absente devient `null` et le front affiche un repli.

## Import Neo4j

`import_catalog.py` utilise `MERGE` sur `id` et deux labels : `CatalogueItem` pour les insignes et emblèmes, `LocalRule` pour Dijon. Chaque nœud créé porte `managed_by = 'faluche-seed'`. L'import remplace les propriétés des nœuds gérés, puis supprime uniquement les anciens nœuds gérés qui ne figurent plus dans le jeu de données. Les anciens nœuds et relations issus des notebooks ne sont pas effacés. Les routes API interrogent uniquement ces deux nouveaux labels ; les notebooks historiques ne doivent plus alimenter l'API publiée.

Avec Compose, le service `seed` importe les JSON après le démarrage de Neo4j et avant l'API. Hors Compose, définir `NEO4J_URI`, `NEO4J_USER` et `NEO4J_PASSWORD`, puis exécuter `python Database/import_catalog.py` dans un environnement avec le pilote `neo4j`. Répéter l'import doit garder les mêmes identifiants et comptes. La réponse de l'API localise les champs avec `?lang=fr|en` et expose les images à `/api/images/{id}`.

## Recette manuelle sur Neo4j réel

`tests/integration_neo4j.py` est un protocole manuel distinct des tests `unittest` avec pilote simulé. Il refuse de fonctionner sans opt-in explicite et n'accepte qu'une adresse IP de boucle locale, un port explicite et la base **`faluche-integration-test`**. Chaque session sélectionne cette base; le script vérifie son nom et refuse tout graphe contenant déjà un nœud, y compris historique. Les variables `NEO4J_URI`, `NEO4J_USER` et `NEO4J_PASSWORD` de l'application ne sont pas utilisées.

Utiliser uniquement un serveur isolé jetable, sans les volumes ni les services Compose du projet. Le script ne crée ni ne supprime un serveur ou une base : l'opérateur prépare un serveur neuf. Le nom utilise des tirets, car les [règles de nommage Neo4j](https://neo4j.com/docs/operations-manual/current/database-administration/standard-databases/naming-databases/) n'autorisent pas les underscores dans les noms de bases. Neo4j Community peut utiliser cette base comme sa seule base utilisateur, configurée au premier démarrage avec [`initial.dbms.default_database`](https://neo4j.com/docs/operations-manual/current/database-administration/standard-databases/configuration-parameters/).

Exemple de préparation manuelle lorsque Docker est disponible (mot de passe réservé à ce serveur jetable) :

```sh
docker run --rm --name faluche-neo4j-test \
  -p 127.0.0.1:17687:7687 \
  -e NEO4J_AUTH=neo4j/faluche-test-only \
  -e NEO4J_initial_dbms_default__database=faluche-integration-test \
  neo4j:5-community
```

Attendre la disponibilité Bolt dans les journaux, puis, depuis la racine dans un autre terminal avec le pilote Python `neo4j` installé :

```sh
FALUCHE_NEO4J_TEST=1 \
FALUCHE_NEO4J_TEST_URI=bolt://127.0.0.1:17687 \
FALUCHE_NEO4J_TEST_DB=faluche-integration-test \
FALUCHE_NEO4J_TEST_USER=neo4j \
FALUCHE_NEO4J_TEST_PASSWORD=faluche-test-only \
python Database/tests/integration_neo4j.py
```

Le protocole importe les deux seeds deux fois et compare leurs identifiants, comptes, propriétés et identifiants de nœuds Neo4j. Il injecte ensuite une propriété obsolète, un nœud géré retiré du seed et des nœuds et une relation historiques non gérés; un nouvel import doit remplacer la propriété, supprimer les seuls nœuds gérés obsolètes et conserver les données historiques. Enfin, les seeds vides doivent lever une erreur avant toute ouverture de session. Les fixtures restent disponibles pour inspection : une seconde exécution du protocole sur le même serveur sera refusée. Pour recommencer, arrêter ce conteneur jetable puis préparer un nouveau serveur.

Seule une exécution réussie contre ce serveur produit une preuve d'intégration réelle. La compilation du script, la revue de ses garde-fous et son refus sans opt-in ne prouvent ni la validité des requêtes Cypher ni l'idempotence sur Neo4j; ces vérifications restent ouvertes tant que le serveur n'est pas disponible.
