import type { CatalogueItem } from "@/types/Catalogue"

export type QuizKind = "emblemes" | "insignes"
export type QuizLevel = 1 | 2 | 3
export type QuizFieldId = "discipline" | "name" | "colors" | "material" | "meaning" | "category"
export type QuizHint = { field: QuizFieldId; index: number }
export type QuizField = { id: QuizFieldId; value: string; provided: boolean; labelKey: string }

const STOP_WORDS = new Set(["a", "au", "aux", "de", "des", "du", "d", "l", "la", "le", "les", "en", "et", "ou", "un", "une", "dans", "sur", "pour", "par", "the", "of", "and", "or", "in", "to", "for", "with", "at", "an", "is", "their", "its"])

export function eligibleQuizItems(items: readonly CatalogueItem[]) {
  return items.filter((item) => item.source.status === "current")
}

export function quizProgressKey(kind: QuizKind, lang: "fr" | "en", itemId: string) {
  return `${kind}:${lang}:${itemId}`
}

export function normalizeWord(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’'`´]/g, " ").toLowerCase().replace(/œ/g, "oe").replace(/æ/g, "ae").trim()
}

export function tokens(value: string) {
  return [...value.normalize("NFC").matchAll(/[\p{L}\p{N}]+/gu)].map((match) => normalizeWord(match[0]))
}

export function quizFieldDescriptors(item: CatalogueItem, kind: QuizKind, categoryLabel: string = item.category, materialLabel: string = item.material ?? "", level: QuizLevel = 3): QuizField[] {
  const provided = level !== 3
  if (kind === "insignes") return [
    { id: "name", value: item.name, provided: false, labelKey: "quiz.fieldInsigne0" },
    { id: "meaning", value: item.meaning ?? "", provided: false, labelKey: "quiz.fieldInsigne1" },
    { id: "category", value: categoryLabel, provided, labelKey: "quiz.fieldInsigne2" },
  ]
  const fields: QuizField[] = [
    { id: "discipline", value: item.discipline ?? "", provided, labelKey: "quiz.fieldEmbleme0" },
    { id: "name", value: item.name, provided: false, labelKey: "quiz.fieldEmbleme1" },
  ]
  if (item.material !== "variable") fields.push(
    { id: "colors", value: item.colors.join(" "), provided: false, labelKey: "quiz.fieldEmbleme2" },
    { id: "material", value: materialLabel, provided, labelKey: "quiz.fieldEmbleme3" },
  )
  return fields
}

export function quizFields(item: CatalogueItem, kind: QuizKind, categoryLabel?: string, materialLabel?: string) {
  return quizFieldDescriptors(item, kind, categoryLabel, materialLabel).map((field) => field.value)
}

export function quizKnownWords(fields: readonly QuizField[], guesses: readonly string[]) {
  return [...guesses, ...fields.filter((field) => field.provided).flatMap((field) => tokens(field.value))]
}

export function acceptsGuess(item: CatalogueItem, kind: QuizKind, guess: string, categoryLabel?: string, materialLabel?: string, level: QuizLevel = 3) {
  return acceptsQuizFieldsGuess(quizFieldDescriptors(item, kind, categoryLabel, materialLabel, level), guess)
}

export function acceptsQuizFieldsGuess(fields: readonly QuizField[], guess: string) {
  const word = normalizeWord(guess)
  return Boolean(word) && !quizKnownWords(fields, []).includes(word) && fields.some((field) => !field.provided && tokens(field.value).includes(word))
}

export function checkQuizFieldsGuess(fields: readonly QuizField[], input: string, previousGuesses: readonly string[]): "oneWord" | "alreadyTried" | "noMatch" | "correct" {
  const word = normalizeWord(input)
  if (!word || word.includes(" ")) return "oneWord"
  if (previousGuesses.some((guess) => normalizeWord(guess) === word)) return "alreadyTried"
  return acceptsQuizFieldsGuess(fields, word) ? "correct" : "noMatch"
}

export function matchQuizFieldsWords(fields: readonly QuizField[], input: string, previousGuesses: readonly string[]) {
  const proposed = [...new Set(tokens(input))]
  if (!proposed.length) return { status: "empty" as const, words: [] }
  const known = new Set(quizKnownWords(fields, previousGuesses).map(normalizeWord))
  const hidden = new Set(fields.filter((field) => !field.provided).flatMap((field) =>
    tokens(field.value).filter((word) => !isRevealed(word, field.value, known)),
  ))
  const words = proposed.filter((word) => hidden.has(word))
  if (words.length) return { status: "correct" as const, words }
  const alreadyTried = new Set(previousGuesses.map(normalizeWord))
  return { status: proposed.every((word) => alreadyTried.has(word)) ? "alreadyTried" as const : "noMatch" as const, words }
}

export function checkGuess(item: CatalogueItem, kind: QuizKind, input: string, previousGuesses: readonly string[], categoryLabel?: string, materialLabel?: string, level: QuizLevel = 3): "oneWord" | "alreadyTried" | "noMatch" | "correct" {
  return checkQuizFieldsGuess(quizFieldDescriptors(item, kind, categoryLabel, materialLabel, level), input, previousGuesses)
}

function isRevealed(word: string, field: string, known: ReadonlySet<string>) {
  const token = normalizeWord(word)
  return known.has(token) || (STOP_WORDS.has(token) && !(token === "a" && tokens(field).length === 1))
}

export function maskText(value: string, guesses: readonly string[], hintedPositions: readonly number[] = []) {
  const known = new Set(guesses.map(normalizeWord))
  const hinted = new Set(hintedPositions)
  return value.replace(/[\p{L}\p{N}]+/gu, (word, offset: number) => {
    if (isRevealed(word, value, known)) return word
    const letters = Array.from(word, (letter, index) => hinted.has(offset + index) ? letter : "_").join("")
    return hintedPositions.some((index) => index >= offset && index < offset + word.length) ? letters : "_".repeat(Math.max(word.length, 3))
  })
}

export function nextQuizHint(fields: readonly QuizField[], guesses: readonly string[], hints: readonly QuizHint[]): QuizHint | null {
  const known = new Set(quizKnownWords(fields, guesses).map(normalizeWord))
  const used = new Set(hints.map((hint) => `${hint.field}:${hint.index}`))
  for (const field of fields) {
    if (field.provided) continue
    for (const match of field.value.matchAll(/[\p{L}\p{N}]+/gu)) {
      if (isRevealed(match[0], field.value, known)) continue
      for (let index = match.index; index < match.index + match[0].length; index++) {
        if (!used.has(`${field.id}:${index}`)) return { field: field.id, index }
      }
    }
  }
  return null
}

export function isComplete(item: CatalogueItem, kind: QuizKind, guesses: readonly string[], categoryLabel?: string, materialLabel?: string, level: QuizLevel = 3, hints: readonly QuizHint[] = []) {
  return isQuizFieldsComplete(quizFieldDescriptors(item, kind, categoryLabel, materialLabel, level), guesses, hints)
}

export function isQuizFieldsComplete(fields: readonly QuizField[], guesses: readonly string[], hints: readonly QuizHint[] = []) {
  return nextQuizHint(fields, guesses, hints) === null
}
