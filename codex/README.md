# Équipe IA portable — FalucheWebApp

Ce dossier contient la source commune des rôles et des skills. Aucun rôle n'impose un fournisseur ou un modèle : le choix de Claude, GPT, Mistral ou d'un autre modèle se fait dans l'outil utilisé. Les fichiers Markdown restent lisibles même sans fonction de sous-agents.

## Rôles

| Rôle | Quand l'utiliser | Fichier |
| --- | --- | --- |
| Orchestrateur | Demande avec plusieurs étapes ou couches | [orchestrateur](agents/orchestrateur.md) |
| Planificateur | Fonctionnalité ou refonte qui demande un découpage | [planificateur](agents/planificateur.md) |
| Architecte de solution | Revue de conception avant un changement de code multi-fichiers ou transversal | [architecte-solution](agents/architecte-solution.md) |
| Développeur | Implémentation ciblée | [developpeur](agents/developpeur.md) |
| Mise en forme des pages | Lisibilité, composition et accessibilité des pages React | [mise-en-forme-pages](agents/mise-en-forme-pages.md) |
| Testeur unitaire | Cas de test et vérification des comportements | [testeur-unitaire](agents/testeur-unitaire.md) |
| Relecteur | Relecture indépendante du diff | [relecteur](agents/relecteur.md) |
| Référent contenu | Règles de la Faluche, corpus, images et provenance | [referent-contenu](agents/referent-contenu.md) |

Pour un changement de code multi-fichiers ou transversal, l'orchestrateur fait d'abord examiner la conception par l'architecte de solution, puis fait implémenter, tester et relire selon le risque. Le planificateur découpe les refontes. Pour une correction locale simple, le développeur peut avancer directement après lecture des consignes pertinentes. Une relecture ou des tests ne sont déclarés terminés qu'après vérification réelle.

## Modèles des agents Codex

Les profils de projet dans `.codex/agents/` fixent le modèle et l'intensité de raisonnement de chaque agent spécialisé. Ils demandent de lire les consignes du rôle correspondant dans `codex/agents/`.

| Agent | Modèle | Intensité (`model_reasoning_effort`) |
| --- | --- | --- |
| Orchestrateur | GPT-6 Astra (`gpt-6-astra`) | `medium` |
| Planificateur | GPT-6.1 Sol (`gpt-6.1-sol`) | `medium` |
| Architecte de solution | GPT-6.1 Sol (`gpt-6.1-sol`) | `high` |
| Développeur | GPT-6.1 Sol (`gpt-6.1-sol`) | `high` |
| Mise en forme des pages | GPT-6.1 Sol (`gpt-6.1-sol`) | `high` |
| Testeur unitaire | GPT-6 Luna (`gpt-6-luna`) | `high` |
| Relecteur | GPT-5.6 Sol (`gpt-5.6-sol`) | `high` |
| Référent contenu | GPT-6.1 Sol (`gpt-6.1-sol`) | `high` |

Ces réglages s'appliquent aux sous-agents nommés ; le modèle de l'agent principal reste celui choisi dans la session. La disponibilité d'un modèle dépend du compte et de l'espace de travail. Voir la [documentation des sous-agents Codex](https://learn.chatgpt.com/docs/agent-configuration/subagents).

## Skills du projet

| Skill | Usage |
| --- | --- |
| [interface-react](skills/interface-react/SKILL.md) | Pages, composants et données locales du front |
| [api-neo4j](skills/api-neo4j/SKILL.md) | Routes FastAPI et requêtes Neo4j |
| [donnees-faluche](skills/donnees-faluche/SKILL.md) | Import, corpus, insignes et emblèmes |
| [quiz-traductions](skills/quiz-traductions/SKILL.md) | Quiz et textes français/anglais |
| [verification](skills/verification/SKILL.md) | Contrôles ciblés après modification |

## Utilisation selon l'outil

- **Codex** : `AGENTS.md` charge les consignes communes et `.codex/agents/` définit les agents spécialisés avec leur modèle. Demander par exemple : « Utilise l'agent `planificateur` puis le skill `codex/skills/api-neo4j/SKILL.md` pour cette fonctionnalité. » Les skills restent accessibles par chemin même si l'installation native de l'environnement ne découvre pas `codex/skills/`.
- **Claude Code** : `CLAUDE.md`, les sous-agents `.claude/agents/` et les liens `.claude/skills/` sont disponibles au niveau du projet. Demander « utilise l'agent developpeur » ou invoquer un skill par son nom.
- **Mistral Vibe Code** : `AGENTS.md`, les agents `.vibe/agents/` et les liens `.vibe/skills/` sont disponibles dans un dossier approuvé par Vibe. Les définitions d'agent renvoient au rôle commun ; le modèle actif reste celui de la configuration Vibe.
- **Autre outil** : joindre `AGENTS.md`, le rôle choisi et le `SKILL.md` utile au contexte de la demande.

Les liens symboliques des skills pointent vers `codex/skills/`. Si un environnement ne conserve pas les liens symboliques, copier les dossiers de skills à l'emplacement natif de l'outil. Les adaptations `.claude/` et `.vibe/` ne sont pas la source à modifier pour changer une méthode : éditer d'abord `codex/`.
