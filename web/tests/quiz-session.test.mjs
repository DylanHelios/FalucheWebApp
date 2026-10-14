import { test } from "node:test"
import assert from "node:assert/strict"
import { addQuizGuess, addQuizHint, emptyQuizSession, getBrowserStorage, quizSessionKey, readQuizSession, resetQuiz, resetQuizCard, revealQuizSolution, reviewWrittenQuizAnswer, selectQuizCard, submitWrittenQuizAnswer, writeQuizSession } from "../src/pages/quiz/quiz-session.ts"

function createStorage(initial = {}) {
  const values = new Map(Object.entries(initial))
  return {
    getItem(key) { return values.get(key) ?? null },
    setItem(key, value) { values.set(key, value) },
  }
}

test("a session can be restored after the quiz page is reopened", () => {
  const storage = createStorage()
  const session = { ...emptyQuizSession(), selectedId: "medicine", guessesById: { "emblemes:fr:medicine": ["medecine", "rouge"] } }

  assert.equal(writeQuizSession(storage, "emblemes", "fr", session), true)
  assert.deepEqual(readQuizSession(storage, "emblemes", "fr"), session)
})

test("quiz kind and language use separate local sessions", () => {
  const storage = createStorage()
  writeQuizSession(storage, "emblemes", "fr", { selectedId: "medicine", guessesById: { "emblemes:fr:medicine": ["rouge"] } })
  writeQuizSession(storage, "emblemes", "en", { selectedId: "law", guessesById: { "emblemes:en:law": ["red"] } })
  writeQuizSession(storage, "insignes", "fr", { selectedId: "badge-a", guessesById: { "insignes:fr:badge-a": ["A"] } })

  assert.equal(readQuizSession(storage, "emblemes", "fr").selectedId, "medicine")
  assert.deepEqual(readQuizSession(storage, "emblemes", "fr").guessesById, { "emblemes:fr:medicine": ["rouge"] })
  assert.equal(readQuizSession(storage, "emblemes", "en").selectedId, "law")
  assert.deepEqual(readQuizSession(storage, "emblemes", "en").guessesById, { "emblemes:en:law": ["red"] })
  assert.equal(readQuizSession(storage, "insignes", "fr").selectedId, "badge-a")
  assert.deepEqual(readQuizSession(storage, "insignes", "fr").guessesById, { "insignes:fr:badge-a": ["A"] })
  assert.notEqual(quizSessionKey("emblemes", "fr"), quizSessionKey("insignes", "fr"))
})

test("selecting and restarting cards preserves only the intended card progress", () => {
  let session = emptyQuizSession()
  session = selectQuizCard(session, "medicine")
  session = addQuizGuess(session, "emblemes:fr:medicine", "rouge")
  session = selectQuizCard(session, "law")
  session = addQuizGuess(session, "emblemes:fr:law", "balance")

  assert.equal(session.selectedId, "law")
  assert.deepEqual(session.guessesById, { "emblemes:fr:medicine": ["rouge"], "emblemes:fr:law": ["balance"] })
  session = resetQuizCard(session, "emblemes:fr:medicine")
  assert.deepEqual(session.guessesById, { "emblemes:fr:law": ["balance"] })
  session = resetQuiz(session)
  assert.deepEqual(session, { ...emptyQuizSession(), selectedId: "law" })
})

test("missing, malformed, or unavailable storage returns an empty session safely", () => {
  const brokenJson = createStorage({ [quizSessionKey("emblemes", "fr")]: "{" })
  const throwingStorage = { getItem() { throw new Error("storage blocked") }, setItem() { throw new Error("quota") } }

  assert.deepEqual(readQuizSession(null, "emblemes", "fr"), emptyQuizSession())
  assert.deepEqual(readQuizSession(createStorage(), "emblemes", "fr"), emptyQuizSession())
  assert.deepEqual(readQuizSession(brokenJson, "emblemes", "fr"), emptyQuizSession())
  assert.deepEqual(readQuizSession(throwingStorage, "emblemes", "fr"), emptyQuizSession())
  assert.equal(writeQuizSession(throwingStorage, "emblemes", "fr", emptyQuizSession()), false)
})

test("browser storage access failure is handled without crashing", () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "window")
  Object.defineProperty(globalThis, "window", { configurable: true, value: { get localStorage() { throw new Error("storage blocked") } } })
  try {
    assert.equal(getBrowserStorage(), null)
  } finally {
    if (previous) Object.defineProperty(globalThis, "window", previous)
    else delete globalThis.window
  }
})

test("invalid guess entries are discarded while a valid selected card is restored", () => {
  const storage = createStorage({
    [quizSessionKey("insignes", "en")]: JSON.stringify({ selectedId: "known-card", guessesById: { "insignes:en:known-card": ["A", 4] } }),
  })

  assert.deepEqual(readQuizSession(storage, "insignes", "en"), {
    selectedId: "known-card",
    guessesById: {},
    hintsById: {},
    solutionsById: {},
    writtenAnswersById: {},
  })
})

test("levels keep separate sessions and legacy progress is imported only into level 3", () => {
  const legacyKey = "faluche:quiz:v1:emblemes:fr"
  const storage = createStorage({ [legacyKey]: JSON.stringify({ selectedId: "medicine", guessesById: { "emblemes:fr:medicine": ["rouge"] } }) })
  assert.deepEqual(readQuizSession(storage, "emblemes", "fr", 1), emptyQuizSession())
  assert.deepEqual(readQuizSession(storage, "emblemes", "fr", 3), { ...emptyQuizSession(), selectedId: "medicine", guessesById: { "emblemes:fr:medicine": ["rouge"] } })
  assert.notEqual(quizSessionKey("emblemes", "fr", 1), quizSessionKey("emblemes", "fr", 3))
  writeQuizSession(storage, "emblemes", "fr", emptyQuizSession(), 3)
  assert.deepEqual(readQuizSession(storage, "emblemes", "fr", 3), emptyQuizSession())
})

test("hints and solutions are scoped to a card and cleared by reset", () => {
  let session = emptyQuizSession()
  session = addQuizHint(session, "emblemes:fr:medicine", { field: "name", index: 0 })
  session = revealQuizSolution(session, "emblemes:fr:medicine")
  assert.deepEqual(session.hintsById["emblemes:fr:medicine"], [{ field: "name", index: 0 }])
  assert.equal(session.solutionsById["emblemes:fr:medicine"], true)
  session = resetQuizCard(session, "emblemes:fr:medicine")
  assert.deepEqual(session, emptyQuizSession())
})

test("written Dijon answers stay pending until reviewed and remain scoped to one card and level", () => {
  const storage = createStorage()
  const firstKey = "local:dijon:fr:dijon-iut-extra"
  const nextKey = "local:dijon:fr:dijon-iut-1"
  let session = submitWrittenQuizAnswer(emptyQuizSession(), firstKey, "  Le circulaire est blanc.  ")
  assert.deepEqual(session.writtenAnswersById[firstKey], { text: "Le circulaire est blanc.", status: "pending" })
  assert.equal(session.solutionsById[firstKey], undefined, "submitting does not reveal or approve a solution")
  assert.equal(writeQuizSession(storage, "local:dijon", "fr", session, 1), true)
  assert.deepEqual(readQuizSession(storage, "local:dijon", "fr", 1), session)
  assert.deepEqual(readQuizSession(storage, "local:dijon", "fr", 2), emptyQuizSession())
  assert.deepEqual(readQuizSession(storage, "local:dijon", "en", 1), emptyQuizSession())
  session = reviewWrittenQuizAnswer(session, firstKey, false)
  assert.equal(session.writtenAnswersById[firstKey].status, "rejected")
  session = submitWrittenQuizAnswer(session, firstKey, "Le circulaire a un liseré.")
  assert.equal(session.writtenAnswersById[firstKey].status, "pending")
  session = reviewWrittenQuizAnswer(session, firstKey, true)
  assert.equal(session.writtenAnswersById[firstKey].status, "accepted")
  assert.equal(session.writtenAnswersById[nextKey], undefined, "the next IUT card is not accepted")
  assert.equal(reviewWrittenQuizAnswer(session, firstKey, false), session, "an accepted answer cannot be silently changed")
  session = resetQuizCard(session, firstKey)
  assert.deepEqual(session, emptyQuizSession())
})

test("older sessions load without written answers and malformed submissions are discarded", () => {
  const key = quizSessionKey("local:dijon", "fr", 1)
  const storage = createStorage({ [key]: JSON.stringify({ selectedId: "dijon-iut-extra", writtenAnswersById: {
    valid: { text: "Une phrase.", status: "pending" },
    invalid: { text: "", status: "accepted" },
    unknown: { text: "Phrase", status: "unknown" },
  } }) })
  assert.deepEqual(readQuizSession(storage, "local:dijon", "fr", 1).writtenAnswersById, { valid: { text: "Une phrase.", status: "pending" } })
  const oldStorage = createStorage({ [key]: JSON.stringify({ selectedId: "dijon-iut-extra" }) })
  assert.deepEqual(readQuizSession(oldStorage, "local:dijon", "fr", 1).writtenAnswersById, {})
})
