import type { DijonRule } from "@/types/Catalogue"
import type { QuizField, QuizLevel } from "@/pages/quiz/quiz-logic"

export type DijonQuizTopic = "insignes" | "rubans" | "fonctionnement" | "filieres" | "emblemes"

function numbered(prefix: string, numbers: readonly number[]) {
  return numbers.map((number) => `dijon-${prefix}-${number}`)
}

// Editorial study aids for the Dijon source (15/10/2025), never additional rules.
// Each included rule is assigned explicitly so mixed wording is reviewed by hand.
const topicIds: Record<DijonQuizTopic, string[]> = {
  insignes: [
    ...numbered("particularites-generales", [2, 3, 4, 7, 8, 9]),
    ...numbered("corpo-droit-et-aes", [9]),
    ...numbered("add", [5]),
    ...numbered("pharma", [3]),
    ...numbered("sciences-humaines-lettres-et-langues", [15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 34, 35]),
    ...numbered("medecine", [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26]),
    ...numbered("sciences-economique-et-gestion", [4, 5]),
  ],
  rubans: [
    ...numbered("particularites-generales", [1]),
    "dijon-iut-extra",
    ...numbered("iut", [1, 2, 3, 4, 5, 6, 7]),
    ...numbered("corpo-bio", [1, 2, 3, 6]),
    ...numbered("corpo-droit-et-aes", [3, 4, 8]),
    ...numbered("add", [2, 3, 4]),
    ...numbered("medecine", [1, 4, 5]),
    ...numbered("sciences-economique-et-gestion", [3]),
  ],
  fonctionnement: [
    ...numbered("corpo-bio", [4, 5, 7]),
    ...numbered("corpo-droit-et-aes", [1, 2, 5, 7, 10, 11, 12]),
    ...numbered("add", [1, 6, 7]),
    ...numbered("pharma", [1, 2, 4, 5, 6]),
    ...numbered("sciences-humaines-lettres-et-langues", [8, 9, 14]),
    ...numbered("medecine", [2, 3, 6, 7]),
    ...numbered("sciences-economique-et-gestion", [2, 6]),
  ],
  filieres: [
    ...numbered("particularites-generales", [5, 6]),
    ...numbered("sciences-humaines-lettres-et-langues", [1, 2, 3, 4, 5, 6, 7, 10, 13]),
  ],
  emblemes: [...numbered("sciences-economique-et-gestion", [1])],
}

export const dijonQuizTopics: Readonly<Record<string, DijonQuizTopic>> = Object.fromEntries(
  (Object.entries(topicIds) as [DijonQuizTopic, string[]][]).flatMap(([topic, ids]) => ids.map((id) => [id, topic])),
)

export function eligibleDijonQuizRules(rules: readonly DijonRule[]) {
  return rules.filter((rule) => ["local", "official"].includes(rule.source.status) && rule.id !== "dijon-sciences-techniques-extra" && Boolean(dijonQuizTopics[rule.id]))
}

export function dijonQuizFields(rule: DijonRule, level: QuizLevel): QuizField[] {
  return [
    { id: "discipline", value: rule.group, provided: level !== 3, labelKey: "dijon.quiz.groupField" },
    { id: "meaning", value: rule.text, provided: false, labelKey: "dijon.quiz.ruleField" },
  ]
}
