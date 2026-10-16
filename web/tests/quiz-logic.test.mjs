import { test } from "node:test"
import assert from "node:assert/strict"
import { acceptsGuess, checkGuess, eligibleQuizItems, isComplete, maskText, nextQuizHint, normalizeWord, quizFieldDescriptors, quizProgressKey, tokens } from "../src/pages/quiz/quiz-logic.ts"

const medicine = {
  id: "medicine", name: "Caducée de médecine", discipline: "Médecine", category: "velours",
  material: "velours", colors: ["Rouge"], source: { status: "current" },
}
const law = {
  id: "law", name: "Glaive et balance", discipline: "Droit", category: "satin",
  material: "satin", colors: ["Rouge"], source: { status: "current" },
}

test("accented and repeated words reveal every matching occurrence", () => {
  assert.equal(normalizeWord("ÉPÉE"), "epee")
  assert.equal(normalizeWord("Cœur"), "coeur")
  assert.deepEqual(tokens("Épée, épée !"), ["epee", "epee"])
  assert.equal(maskText("Épée et épée", ["epee"]), "Épée et épée")
})

test("a correct colour guess is scoped to the selected card", () => {
  const guesses = { medicine: ["rouge"], law: [] }
  assert.equal(acceptsGuess(medicine, "emblemes", "rouge", "Velours", "Velours"), true)
  assert.equal(maskText(medicine.colors[0], guesses.medicine), "Rouge")
  assert.equal(maskText(law.colors[0], guesses.law), "_____")
  assert.equal(isComplete(law, "emblemes", guesses.law, "Satin", "Satin"), false)
})

test("wrong words do not match and a complete card can restart", () => {
  const words = ["medecine", "caducee", "rouge", "velours"]
  assert.equal(acceptsGuess(medicine, "emblemes", "navet", "Velours", "Velours"), false)
  assert.equal(isComplete(medicine, "emblemes", words, "Velours", "Velours"), true)
  assert.equal(isComplete(medicine, "emblemes", [], "Velours", "Velours"), false)
})

test("guess feedback distinguishes empty, multiword, wrong, duplicate and accented correct answers", () => {
  assert.equal(checkGuess(medicine, "emblemes", "   ", []), "oneWord")
  assert.equal(checkGuess(medicine, "emblemes", "rouge foncé", []), "oneWord")
  assert.equal(checkGuess(medicine, "emblemes", "navet", []), "noMatch")
  assert.equal(checkGuess(medicine, "emblemes", "MEDÉCINE", ["medecine"]), "alreadyTried")
  assert.equal(checkGuess(medicine, "emblemes", "MÉDECINE", []), "correct")
})

test("quiz cards and language keep separate progress keys", () => {
  assert.notEqual(quizProgressKey("emblemes", "fr", medicine.id), quizProgressKey("emblemes", "fr", law.id))
  assert.notEqual(quizProgressKey("emblemes", "fr", medicine.id), quizProgressKey("emblemes", "en", medicine.id))
  assert.notEqual(quizProgressKey("emblemes", "fr", medicine.id), quizProgressKey("insignes", "fr", medicine.id))
})

test("only current national entries are eligible for quizzes", () => {
  const obsolete = { ...medicine, id: "old", source: { ...medicine.source, status: "inactive" } }
  const conflict = { ...law, id: "conflict", source: { ...law.source, status: "conflict" } }
  assert.deepEqual(eligibleQuizItems([medicine, law, obsolete, conflict]).map((item) => item.id), ["medicine", "law"])
})

test("variable study paths are quizzed without inventing a fixed colour", () => {
  const las = { ...medicine, id: "las", discipline: "LAS", name: "Emblème de la discipline majoritaire", material: "variable", colors: ["Selon la discipline principale et le parcours"] }
  assert.equal(acceptsGuess(las, "emblemes", "rouge", "Selon la filière", "Selon la filière"), false)
  assert.equal(acceptsGuess(las, "emblemes", "LAS", "Selon la filière", "Selon la filière"), true)
  assert.deepEqual(quizFieldDescriptors(las, "emblemes", "Selon la filière", "Selon la filière", 1).map((field) => field.id), ["discipline", "name"])
})

test("the letter A insignia requires a guess while articles stay readable", () => {
  const letter = { ...medicine, name: "« A »", meaning: "Amour", category: "autodecerne" }
  assert.equal(maskText(letter.name, []), "« ___ »")
  assert.equal(maskText(letter.name, ["a"]), "« A »")
  assert.equal(acceptsGuess(letter, "insignes", "A", "Autodécernés"), true)
  assert.equal(isComplete(letter, "insignes", ["amour", "autodecernes"], "Autodécernés"), false)
  assert.equal(isComplete(letter, "insignes", ["a", "amour", "autodecernes"], "Autodécernés"), true)
  assert.equal(maskText("A badge and a ribbon", []), "A _____ and a ______")
  assert.equal(maskText("À la faculté", []), "À la _______")
})

test("levels provide only their advertised fields and do not require supplied answers", () => {
  for (const level of [1, 2]) {
    const emblemFields = quizFieldDescriptors(medicine, "emblemes", "Velours", "Velours", level)
    assert.deepEqual(emblemFields.filter((field) => field.provided).map((field) => field.id), ["discipline", "material"])
    assert.equal(acceptsGuess(medicine, "emblemes", "velours", "Velours", "Velours", level), false)
    assert.equal(isComplete(medicine, "emblemes", ["caducee", "rouge"], "Velours", "Velours", level), true)
    const badge = { ...medicine, name: "Cœur", meaning: "Amour", category: "autodecerne" }
    assert.deepEqual(quizFieldDescriptors(badge, "insignes", "Autodécernés", "", level).filter((field) => field.provided).map((field) => field.id), ["category"])
    assert.equal(isComplete(badge, "insignes", ["coeur", "amour"], "Autodécernés", "", level), true)
  }
  assert.equal(isComplete(medicine, "emblemes", ["caducee", "rouge"], "Velours", "Velours", 3), false)
  assert.equal(quizFieldDescriptors(medicine, "emblemes", "Velours", "Velours", 3).some((field) => field.provided), false)
})

test("each hint reveals exactly one letter and can finish a card without guessing a whole word", () => {
  const fields = quizFieldDescriptors(medicine, "emblemes", "Velours", "Velours", 1)
  const first = nextQuizHint(fields, [], [])
  assert.deepEqual(first, { field: "name", index: 0 })
  assert.equal(maskText(medicine.name, [], [first.index]), "C______ de ________")
  assert.equal(isComplete(medicine, "emblemes", [], "Velours", "Velours", 1, [first]), false)
  const hints = []
  let next
  while ((next = nextQuizHint(fields, [], hints))) hints.push(next)
  assert.equal(isComplete(medicine, "emblemes", [], "Velours", "Velours", 1, hints), true)
})
