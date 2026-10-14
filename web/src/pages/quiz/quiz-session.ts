import type { QuizHint, QuizLevel } from "./quiz-logic"

export type QuizKind = "emblemes" | "insignes" | "local:dijon"
export type QuizLanguage = "fr" | "en"
export type WrittenQuizAnswer = { text: string; status: "pending" | "accepted" | "rejected" }

export type QuizSession = {
  selectedId: string | null
  guessesById: Record<string, string[]>
  hintsById: Record<string, QuizHint[]>
  solutionsById: Record<string, boolean>
  writtenAnswersById: Record<string, WrittenQuizAnswer>
}

type ReadableStorage = Pick<Storage, "getItem">
type WritableStorage = Pick<Storage, "setItem">

export function quizSessionKey(kind: QuizKind, lang: QuizLanguage, level: QuizLevel = 3) {
  return `faluche:quiz:v2:${kind}:${lang}:${level}`
}

function legacyQuizSessionKey(kind: QuizKind, lang: QuizLanguage) {
  if (kind === "local:dijon") return null
  return `faluche:quiz:v1:${kind}:${lang}`
}

export function emptyQuizSession(): QuizSession {
  return { selectedId: null, guessesById: {}, hintsById: {}, solutionsById: {}, writtenAnswersById: {} }
}

export function selectQuizCard(session: QuizSession, cardId: string): QuizSession {
  return { ...session, selectedId: cardId }
}

export function addQuizGuess(session: QuizSession, cardKey: string, guess: string): QuizSession {
  return { ...session, guessesById: { ...session.guessesById, [cardKey]: [...(session.guessesById[cardKey] ?? []), guess] } }
}

export function addQuizHint(session: QuizSession, cardKey: string, hint: QuizHint): QuizSession {
  return { ...session, hintsById: { ...session.hintsById, [cardKey]: [...(session.hintsById[cardKey] ?? []), hint] } }
}

export function revealQuizSolution(session: QuizSession, cardKey: string): QuizSession {
  return { ...session, solutionsById: { ...session.solutionsById, [cardKey]: true } }
}

export function submitWrittenQuizAnswer(session: QuizSession, cardKey: string, text: string): QuizSession {
  return { ...session, writtenAnswersById: { ...session.writtenAnswersById, [cardKey]: { text: text.trim(), status: "pending" } } }
}

export function reviewWrittenQuizAnswer(session: QuizSession, cardKey: string, accepted: boolean): QuizSession {
  const answer = session.writtenAnswersById[cardKey]
  if (!answer || answer.status !== "pending") return session
  return { ...session, writtenAnswersById: { ...session.writtenAnswersById, [cardKey]: { ...answer, status: accepted ? "accepted" : "rejected" } } }
}

export function resetQuizCard(session: QuizSession, cardKey: string): QuizSession {
  const guessesById = { ...session.guessesById }
  const hintsById = { ...session.hintsById }
  const solutionsById = { ...session.solutionsById }
  const writtenAnswersById = { ...session.writtenAnswersById }
  delete guessesById[cardKey]
  delete hintsById[cardKey]
  delete solutionsById[cardKey]
  delete writtenAnswersById[cardKey]
  return { ...session, guessesById, hintsById, solutionsById, writtenAnswersById }
}

export function resetQuiz(session: QuizSession): QuizSession {
  return { ...emptyQuizSession(), selectedId: session.selectedId }
}

const FIELD_IDS = new Set(["discipline", "name", "colors", "material", "meaning", "category"])

function parseSession(raw: string): QuizSession {
  const value: unknown = JSON.parse(raw)
  if (!value || typeof value !== "object") return emptyQuizSession()
  const candidate = value as Partial<QuizSession>
  const session = emptyQuizSession()
  session.selectedId = typeof candidate.selectedId === "string" ? candidate.selectedId : null
  if (candidate.guessesById && typeof candidate.guessesById === "object" && !Array.isArray(candidate.guessesById)) {
    for (const [id, guesses] of Object.entries(candidate.guessesById)) {
      if (Array.isArray(guesses) && guesses.every((guess) => typeof guess === "string")) session.guessesById[id] = guesses
    }
  }
  if (candidate.hintsById && typeof candidate.hintsById === "object" && !Array.isArray(candidate.hintsById)) {
    for (const [id, hints] of Object.entries(candidate.hintsById)) {
      if (Array.isArray(hints)) session.hintsById[id] = hints.filter((hint): hint is QuizHint => Boolean(hint && typeof hint === "object" && FIELD_IDS.has(hint.field) && Number.isSafeInteger(hint.index) && hint.index >= 0))
    }
  }
  if (candidate.solutionsById && typeof candidate.solutionsById === "object" && !Array.isArray(candidate.solutionsById)) {
    for (const [id, revealed] of Object.entries(candidate.solutionsById)) {
      if (revealed === true) session.solutionsById[id] = true
    }
  }
  if (candidate.writtenAnswersById && typeof candidate.writtenAnswersById === "object" && !Array.isArray(candidate.writtenAnswersById)) {
    for (const [id, answer] of Object.entries(candidate.writtenAnswersById)) {
      if (answer && typeof answer === "object" && typeof answer.text === "string" && answer.text.trim().length > 0 && answer.text.length <= 4000
        && ["pending", "accepted", "rejected"].includes(answer.status)) {
        session.writtenAnswersById[id] = { text: answer.text, status: answer.status }
      }
    }
  }
  return session
}

export function readQuizSession(storage: ReadableStorage | null, kind: QuizKind, lang: QuizLanguage, level: QuizLevel = 3): QuizSession {
  if (!storage) return emptyQuizSession()
  try {
    const raw = storage.getItem(quizSessionKey(kind, lang, level))
    if (raw !== null) return parseSession(raw)
    const legacyKey = level === 3 ? legacyQuizSessionKey(kind, lang) : null
    if (legacyKey) {
      const legacy = storage.getItem(legacyKey)
      if (legacy !== null) return parseSession(legacy)
    }
    return emptyQuizSession()
  } catch {
    return emptyQuizSession()
  }
}

export function writeQuizSession(storage: WritableStorage | null, kind: QuizKind, lang: QuizLanguage, session: QuizSession, level: QuizLevel = 3) {
  if (!storage) return false
  try {
    storage.setItem(quizSessionKey(kind, lang, level), JSON.stringify(session))
    return true
  } catch {
    return false
  }
}

export function getBrowserStorage(): Storage | null {
  if (typeof window === "undefined") return null
  try {
    return window.localStorage
  } catch {
    return null
  }
}
