import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { dijonQuizFields, dijonQuizTopics, eligibleDijonQuizRules } from "../src/data/dijon-quiz.ts"
import { groupDijonParticularities } from "../src/data/dijon-particularities.ts"
import { checkQuizFieldsGuess, isQuizFieldsComplete, matchQuizFieldsWords, nextQuizHint, quizKnownWords, tokens } from "../src/pages/quiz/quiz-logic.ts"
import { emptyQuizSession, quizSessionKey, readQuizSession, writeQuizSession } from "../src/pages/quiz/quiz-session.ts"

const seed = JSON.parse(readFileSync(new URL("../../Database/seed/dijon.json", import.meta.url), "utf8"))
const rules = seed.map((row) => ({
  id: row.id, number: row.number, group: row.group_fr, text: row.text_fr,
  source: { document: row.source_document, edition: row.source_edition, scope: row.source_scope, status: row.source_status, article: row.source_article_fr, page: row.source_page },
}))
const particularities = groupDijonParticularities(rules)

test("Dijon quiz covers every sourced local or official rule with an explicit theme", () => {
  const eligible = eligibleDijonQuizRules(rules)
  assert.equal(rules.length, 130)
  assert.equal(particularities.length, 123)
  assert.equal(particularities.find((item) => item.id === "dijon-iut").rules.length, 8)
  assert.equal(eligible.length, 111)
  assert.equal(Object.keys(dijonQuizTopics).length, eligible.length)
  assert.deepEqual(Object.keys(dijonQuizTopics).sort(), eligible.map((rule) => rule.id).sort())
  assert.ok(eligible.every((rule) => rule.source.document === "Particularités Dijon" && rule.source.edition === "15/10/2025" && rule.source.scope === "dijon"))
  assert.deepEqual(eligible.filter((rule) => rule.group === rules.find((item) => item.id === "dijon-iut-extra").group).map((rule) => rule.id),
    ["dijon-iut-extra", ...Array.from({ length: 7 }, (_, index) => `dijon-iut-${index + 1}`)])
  assert.ok(!eligible.some((rule) => rule.id === "dijon-sciences-techniques-extra"))
  assert.ok(!eligible.some((rule) => ["unofficial", "review", "inactive"].includes(rule.source.status)))
})

test("Dijon levels provide group and theme as clues without treating them as guessed words", () => {
  const rule = rules.find((item) => item.id === "dijon-medecine-1")
  const easy = dijonQuizFields(rule, 1)
  const medium = dijonQuizFields(rule, 2)
  const hard = dijonQuizFields(rule, 3)
  assert.deepEqual(easy.map((field) => field.provided), [true, false])
  assert.deepEqual(medium.map((field) => field.provided), [true, false])
  assert.deepEqual(hard.map((field) => field.provided), [false, false])
  assert.equal(checkQuizFieldsGuess(easy, "médecine", []), "noMatch")
  assert.equal(checkQuizFieldsGuess(hard, "médecine", []), "correct")
  assert.ok(quizKnownWords(easy, []).includes("medecine"))
  assert.ok(!quizKnownWords(hard, []).includes("medecine"))
  const hint = nextQuizHint(easy, [], [])
  assert.equal(hint.field, "meaning")
  assert.equal(isQuizFieldsComplete(easy, [], [hint]), false)
})

test("IUT quiz checks each sourced variation independently", () => {
  const cards = eligibleDijonQuizRules(rules).filter((rule) => rule.id.startsWith("dijon-iut-"))
  assert.equal(cards.length, 8)
  assert.equal(cards[0].id, "dijon-iut-extra")
  assert.equal(cards[0].text.includes(cards[1].text), false, "IUT text is not concatenated in the quiz")
  assert.equal(isQuizFieldsComplete(dijonQuizFields(cards[1], 1), tokens(cards[0].text)), false, "solving the introduction does not solve another IUT card")
})

test("Dijon progress is isolated from national quiz and legacy keys", () => {
  const store = new Map([["faluche:quiz:v1:emblemes:fr", JSON.stringify({ selectedId: "old", guessesById: { old: ["rouge"] } })]])
  const storage = { getItem: (key) => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) }
  assert.notEqual(quizSessionKey("local:dijon", "fr", 1), quizSessionKey("emblemes", "fr", 1))
  assert.notEqual(quizSessionKey("local:dijon", "fr", 1), quizSessionKey("local:dijon", "fr", 2))
  assert.deepEqual(readQuizSession(storage, "local:dijon", "fr", 3), emptyQuizSession())
  const session = { ...emptyQuizSession(), selectedId: "dijon-medecine-1" }
  assert.equal(writeQuizSession(storage, "local:dijon", "fr", session, 2), true)
  assert.deepEqual(readQuizSession(storage, "local:dijon", "fr", 2), session)
  assert.deepEqual(readQuizSession(storage, "local:dijon", "en", 2), emptyQuizSession())
  const oldIutSession = { ...emptyQuizSession(), selectedId: "dijon-iut", solutionsById: { "local:dijon:fr:dijon-iut": true } }
  assert.equal(writeQuizSession(storage, "local:dijon", "fr", oldIutSession, 1), true)
  const restored = readQuizSession(storage, "local:dijon", "fr", 1)
  assert.equal(eligibleDijonQuizRules(rules).filter((rule) => rule.id.startsWith("dijon-iut-")).some((rule) => restored.solutionsById[`local:dijon:fr:${rule.id}`]), false,
    "an old aggregate solution must not pre-validate the eight separate cards")
})

test("a Dijon phrase reveals every new source word without changing single-word national validation", () => {
  const fields = [
    { id: "discipline", value: "Médecine", provided: true, labelKey: "group" },
    { id: "meaning", value: "Le ruban bleu porte une épée, une épée.", provided: false, labelKey: "rule" },
  ]
  assert.deepEqual(matchQuizFieldsWords(fields, " ! ", []), { status: "empty", words: [] })
  assert.deepEqual(matchQuizFieldsWords(fields, "médecine et le", []), { status: "noMatch", words: [] }, "provided and visible words are not counted")
  assert.deepEqual(tokens("E\u0301pe\u0301e !"), ["epee"], "decomposed accents stay within one word")
  const first = matchQuizFieldsWords(fields, "Le RUBAN, bleu et épe\u0301e ! navet ruban", [])
  assert.deepEqual(first, { status: "correct", words: ["ruban", "bleu", "epee"] })
  assert.equal(isQuizFieldsComplete(fields, first.words), false)
  assert.deepEqual(matchQuizFieldsWords(fields, "ruban épée", first.words), { status: "alreadyTried", words: [] })
  const second = matchQuizFieldsWords(fields, "porte une épée", first.words)
  assert.deepEqual(second, { status: "correct", words: ["porte"] })
  assert.equal(isQuizFieldsComplete(fields, [...first.words, ...second.words]), true)
  assert.equal(checkQuizFieldsGuess(fields, "ruban bleu", []), "oneWord", "national validation remains single-word")
})
