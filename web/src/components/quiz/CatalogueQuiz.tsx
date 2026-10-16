import { useMemo, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { ImageOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { EmptyState, PageHeader, SourceBadge } from "@/components/catalogue"
import { ImageWithFallback } from "@/components/image-with-fallback"
import { useCatalogue } from "@/hooks/useCatalogue"
import { EMBLEME_CATEGORIES, INSIGNE_CATEGORIES, type CatalogueItem } from "@/types/Catalogue"
import { checkGuess, eligibleQuizItems, isComplete, maskText, nextQuizHint, normalizeWord, quizFieldDescriptors, quizKnownWords, quizProgressKey, type QuizKind, type QuizLevel } from "@/pages/quiz/quiz-logic"
import { addQuizGuess, addQuizHint, getBrowserStorage, quizSessionKey, readQuizSession, resetQuiz, resetQuizCard, revealQuizSolution, selectQuizCard, writeQuizSession, type QuizSession } from "@/pages/quiz/quiz-session"

const LEVELS: QuizLevel[] = [1, 2, 3]

export default function QuizPage({ kind }: { kind: QuizKind }) {
  const { t, i18n } = useTranslation()
  const { items: loaded } = useCatalogue({ kind })
  const items = useMemo(() => eligibleQuizItems(loaded), [loaded])
  const lang = i18n.language.startsWith("en") ? "en" : "fr"
  const [level, setLevel] = useState<QuizLevel>(1)
  const storage = getBrowserStorage()
  const sessionKey = quizSessionKey(kind, lang, level)
  const [sessions, setSessions] = useState<Record<string, QuizSession>>({})
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({})
  const session = sessions[sessionKey] ?? readQuizSession(storage, kind, lang, level)
  const [transient, setTransient] = useState({ key: sessionKey, input: "", feedback: "", persistenceFailed: false })
  const currentTransient = transient.key === sessionKey ? transient : { key: sessionKey, input: "", feedback: "", persistenceFailed: false }
  const input = currentTransient.input
  const feedback = currentTransient.feedback
  const setInput = (value: string) => setTransient((current) => ({ ...(current.key === sessionKey ? current : { key: sessionKey, input: "", feedback: "", persistenceFailed: false }), input: value }))
  const setFeedback = (value: string) => setTransient((current) => ({ ...(current.key === sessionKey ? current : { key: sessionKey, input: "", feedback: "", persistenceFailed: false }), feedback: value }))
  const inputRef = useRef<HTMLInputElement>(null)
  const selected = items.find((item) => item.id === session.selectedId) ?? items[0]
  const cardKey = (item: CatalogueItem) => quizProgressKey(kind, lang, item.id)
  const labels = (item: CatalogueItem) => [t(`categories.${item.category}`), t(`categories.${item.material ?? ""}`)] as const
  const guessesFor = (item: CatalogueItem) => session.guessesById[cardKey(item)] ?? []
  const hintsFor = (item: CatalogueItem) => session.hintsById[cardKey(item)] ?? []
  const solved = (item: CatalogueItem) => Boolean(session.solutionsById[cardKey(item)]) || isComplete(item, kind, guessesFor(item), ...labels(item), level, hintsFor(item))
  const completed = items.filter(solved).length
  const done = selected ? solved(selected) : false
  const solutionShown = selected ? Boolean(session.solutionsById[cardKey(selected)]) : false
  const selectedFields = selected ? quizFieldDescriptors(selected, kind, ...labels(selected), level) : []
  const guesses = selected ? guessesFor(selected) : []
  const hints = selected ? hintsFor(selected) : []
  const knownWords = quizKnownWords(selectedFields, guesses)
  const nextHint = nextQuizHint(selectedFields, guesses, hints)
  const imageVisible = level === 1 || done
  const groups = useMemo(() => {
    if (level === 3) return []
    const values = new Map<string, CatalogueItem[]>()
    for (const item of items) values.set(item.category, [...(values.get(item.category) ?? []), item])
    const order: readonly string[] = kind === "emblemes" ? EMBLEME_CATEGORIES : INSIGNE_CATEGORIES
    return [...values.entries()].sort(([a], [b]) => order.indexOf(a) - order.indexOf(b))
  }, [items, kind, level])

  const updateSession = (update: (current: QuizSession) => QuizSession) => {
    const next = update(sessions[sessionKey] ?? session)
    setSessions((previous) => ({ ...previous, [sessionKey]: next }))
    const saved = writeQuizSession(storage, kind, lang, next, level)
    setTransient((current) => ({ ...(current.key === sessionKey ? current : { key: sessionKey, input: "", feedback: "", persistenceFailed: false }), persistenceFailed: !saved }))
  }
  const select = (id: string) => {
    updateSession((current) => selectQuizCard(current, id))
    const item = items.find((entry) => entry.id === id)
    if (item && level !== 3) setExpandedGroups((previous) => ({ ...previous, [`${sessionKey}:${item.category}`]: true }))
    setInput("")
    setFeedback("")
    inputRef.current?.focus()
  }
  const submit = () => {
    if (!selected || done) return
    const outcome = checkGuess(selected, kind, input, guesses, ...labels(selected), level)
    if (outcome !== "correct") { setFeedback(t(`quiz.${outcome}`)); return }
    updateSession((current) => addQuizGuess(current, cardKey(selected), normalizeWord(input)))
    setInput("")
    setFeedback(t("quiz.correct"))
    inputRef.current?.focus()
  }
  const addHint = () => {
    if (!selected || !nextHint || done) return
    updateSession((current) => addQuizHint(current, cardKey(selected), nextHint))
    setFeedback(t("quiz.hintRevealed"))
  }
  const showSolution = () => {
    if (!selected || done) return
    updateSession((current) => revealQuizSolution(current, cardKey(selected)))
    setFeedback(t("quiz.solutionRevealed"))
  }
  const resetCard = () => { if (selected) updateSession((current) => resetQuizCard(current, cardKey(selected))); setFeedback(""); setInput("") }
  const nextCard = () => {
    if (!selected || items.length < 2) return
    const index = items.findIndex((item) => item.id === selected.id)
    select(items[(index + 1) % items.length].id)
  }
  const renderPickerCard = (item: CatalogueItem, index: number) => {
    const revealed = solved(item)
    const showImage = level === 1 || revealed
    return <button key={item.id} type="button" onClick={() => select(item.id)} aria-current={selected?.id === item.id ? "true" : undefined} className={`quiz-picker-card${selected?.id === item.id ? " selected" : ""}`}>
      {showImage && <span className="quiz-picker-image"><ImageWithFallback url={item.imageUrl} alt={revealed ? item.name : t("quiz.imageClue")} lazy /></span>}
      <span className="quiz-picker-copy"><span>{t("quiz.cardNumber", { number: index + 1 })}</span>{revealed && <strong>{item.name}</strong>}{!revealed && kind === "emblemes" && level !== 3 && <small>{item.discipline}</small>}{revealed && <small>{session.solutionsById[cardKey(item)] ? t("quiz.solutionLabel") : t("quiz.completedLabel")}</small>}</span>
    </button>
  }

  return <div className="page-container"><PageHeader eyebrow={t("nav.quiz")} title={t(kind === "emblemes" ? "nav.quizEmblemes" : "nav.quizInsignes")} intro={t("quiz.instructions")} />
    <fieldset className="quiz-levels"><legend>{t("quiz.chooseLevel")}</legend><div>{LEVELS.map((value) => <button key={value} type="button" aria-pressed={level === value} className={level === value ? "selected" : ""} onClick={() => setLevel(value)}><strong>{t("quiz.level", { number: value })}</strong><span>{t(`quiz.${kind}Level${value}`)}</span></button>)}</div></fieldset>
    <EmptyState empty={!items.length} />
    {selected && <>
      <p className="result-count" aria-live="polite">{t("quiz.progress", { count: completed, total: items.length })}</p>
      <div className="quiz-layout"><nav className="quiz-picker" aria-label={t("quiz.chooseCard")}>
        {level === 3 ? items.map(renderPickerCard) : groups.map(([category, entries]) => {
          const groupKey = `${sessionKey}:${category}`
          const expanded = expandedGroups[groupKey] ?? selected?.category === category
          return <details key={category} open={expanded} className="quiz-group"><summary onClick={(event) => { event.preventDefault(); setExpandedGroups((previous) => ({ ...previous, [groupKey]: !expanded })) }}>{t(`categories.${category}`)} <span>{entries.length}</span></summary><div>{entries.map((item) => renderPickerCard(item, items.indexOf(item)))}</div></details>
        })}
      </nav><section className="quiz-active" id="quiz-active"><p className="eyebrow">{t("quiz.activeCard")} · {t("quiz.cardNumber", { number: items.indexOf(selected) + 1 })}</p>
        <div className="quiz-image">{imageVisible ? <ImageWithFallback url={selected.imageUrl} alt={done ? selected.name : t("quiz.imageClue")} /> : <ImageOff aria-hidden="true" size={36} />}</div>
        {selectedFields.map((field) => <p className="quiz-field" key={field.id}><span>{t(field.labelKey)}</span><strong>{field.provided || done ? field.value : maskText(field.value, knownWords, hints.filter((hint) => hint.field === field.id).map((hint) => hint.index))}</strong></p>)}
        {done && <><p className="quiz-complete" role="status">{t(solutionShown ? "quiz.solutionComplete" : "quiz.cardComplete")}</p><SourceBadge source={selected.source} /></>}
        <div className="quiz-controls"><label htmlFor="quiz-guess">{t("quiz.guessLabel")}</label><div><Input ref={inputRef} id="quiz-guess" value={input} disabled={done} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); submit() } }} autoComplete="off" /><Button type="button" onClick={submit} disabled={done}>{t("quiz.submit")}</Button></div><div className="quiz-help"><Button type="button" variant="outline" onClick={addHint} disabled={done || !nextHint}>{t("quiz.hint")}</Button><Button type="button" variant="outline" onClick={showSolution} disabled={done}>{t("quiz.solution")}</Button></div><p role="status" aria-live="polite">{feedback}</p>{currentTransient.persistenceFailed && <p role="status" aria-live="polite">{t("quiz.persistenceUnavailable")}</p>}<div><Button type="button" variant="outline" onClick={resetCard}>{t("quiz.resetCard")}</Button><Button type="button" variant="outline" onClick={nextCard}>{t("quiz.nextCard")}</Button><Button type="button" variant="ghost" onClick={() => { updateSession((current) => resetQuiz(current)); setInput(""); setFeedback("") }}>{t("quiz.resetAll")}</Button></div></div>
      </section></div>
    </>}
  </div>
}
