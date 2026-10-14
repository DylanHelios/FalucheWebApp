import { useMemo, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { EmptyState, PageHeader, SourceBadge } from "@/components/catalogue"
import { useCatalogue } from "@/hooks/useCatalogue"
import { dijonQuizFields, dijonQuizTopics, eligibleDijonQuizRules } from "@/data/dijon-quiz"
import type { DijonRule } from "@/types/Catalogue"
import { isQuizFieldsComplete, maskText, matchQuizFieldsWords, nextQuizHint, quizKnownWords, type QuizLevel } from "./quiz-logic"
import { addQuizGuess, addQuizHint, getBrowserStorage, quizSessionKey, readQuizSession, resetQuiz, resetQuizCard, revealQuizSolution, reviewWrittenQuizAnswer, selectQuizCard, submitWrittenQuizAnswer, writeQuizSession, type QuizSession } from "./quiz-session"

const KIND = "local:dijon" as const
const LEVELS: QuizLevel[] = [1, 2, 3]
type Transient = { key: string; input: string; writtenInput: string | null; feedback: string; persistenceFailed: boolean }
const freshTransient = (key: string): Transient => ({ key, input: "", writtenInput: null, feedback: "", persistenceFailed: false })

export default function DijonQuizPage() {
  const { t, i18n } = useTranslation()
  const { items: loaded } = useCatalogue({ kind: "dijon" })
  const items = useMemo(() => eligibleDijonQuizRules(loaded), [loaded])
  const lang = i18n.language.startsWith("en") ? "en" : "fr"
  const [level, setLevel] = useState<QuizLevel>(1)
  const storage = getBrowserStorage()
  const sessionKey = quizSessionKey(KIND, lang, level)
  const [sessions, setSessions] = useState<Record<string, QuizSession>>({})
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({})
  const [reviewVisible, setReviewVisible] = useState<Record<string, boolean>>({})
  const session = sessions[sessionKey] ?? readQuizSession(storage, KIND, lang, level)
  const [transient, setTransient] = useState<Transient>(() => freshTransient(sessionKey))
  const currentTransient = transient.key === sessionKey ? transient : freshTransient(sessionKey)
  const inputRef = useRef<HTMLInputElement>(null)
  const selectedId = session.selectedId === "dijon-iut" ? "dijon-iut-extra" : session.selectedId
  const selected = items.find((item) => item.id === selectedId) ?? items[0]
  const cardKey = (rule: DijonRule) => `${KIND}:${lang}:${rule.id}`
  const guessesFor = (rule: DijonRule) => session.guessesById[cardKey(rule)] ?? []
  const hintsFor = (rule: DijonRule) => session.hintsById[cardKey(rule)] ?? []
  const solved = (rule: DijonRule) => session.writtenAnswersById[cardKey(rule)]?.status === "accepted" || Boolean(session.solutionsById[cardKey(rule)]) || isQuizFieldsComplete(dijonQuizFields(rule, level), guessesFor(rule), hintsFor(rule))
  const completed = items.filter(solved).length
  const done = selected ? solved(selected) : false
  const solutionShown = selected ? Boolean(session.solutionsById[cardKey(selected)]) : false
  const fields = selected ? dijonQuizFields(selected, level) : []
  const guesses = selected ? guessesFor(selected) : []
  const hints = selected ? hintsFor(selected) : []
  const writtenAnswer = selected ? session.writtenAnswersById[cardKey(selected)] : undefined
  const writtenInput = currentTransient.writtenInput ?? writtenAnswer?.text ?? ""
  const reviewKey = selected ? `${sessionKey}:${selected.id}` : ""
  const knownWords = quizKnownWords(fields, guesses)
  const nextHint = nextQuizHint(fields, guesses, hints)
  const groups = useMemo(() => {
    if (level === 3) return []
    const grouped = new Map<string, DijonRule[]>()
    for (const item of items) grouped.set(item.group, [...(grouped.get(item.group) ?? []), item])
    return [...grouped]
  }, [items, level])

  const updateSession = (update: (current: QuizSession) => QuizSession) => {
    const next = update(sessions[sessionKey] ?? session)
    setSessions((previous) => ({ ...previous, [sessionKey]: next }))
    const saved = writeQuizSession(storage, KIND, lang, next, level)
    setTransient((current) => ({ ...(current.key === sessionKey ? current : freshTransient(sessionKey)), persistenceFailed: !saved }))
  }
  const setInput = (input: string) => setTransient((current) => ({ ...(current.key === sessionKey ? current : freshTransient(sessionKey)), input }))
  const setWrittenInput = (writtenInput: string | null) => setTransient((current) => ({ ...(current.key === sessionKey ? current : freshTransient(sessionKey)), writtenInput }))
  const setFeedback = (feedback: string) => setTransient((current) => ({ ...(current.key === sessionKey ? current : freshTransient(sessionKey)), feedback }))
  const select = (id: string) => {
    updateSession((current) => selectQuizCard(current, id))
    const rule = items.find((item) => item.id === id)
    if (rule && level !== 3) setExpandedGroups((previous) => ({ ...previous, [`${sessionKey}:${rule.group}`]: true }))
    setInput("")
    setWrittenInput(null)
    setFeedback("")
    inputRef.current?.focus()
  }
  const submit = () => {
    if (!selected || done) return
    const outcome = matchQuizFieldsWords(fields, currentTransient.input, guesses)
    if (outcome.status !== "correct") { setFeedback(t(`dijon.quiz.feedback.${outcome.status}`)); return }
    updateSession((current) => outcome.words.reduce((next, word) => addQuizGuess(next, cardKey(selected), word), current))
    setInput("")
    setFeedback(t("dijon.quiz.feedback.wordsFound", { count: outcome.words.length }))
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
  const submitWritten = () => {
    if (!selected || writtenAnswer?.status === "accepted") return
    if (!writtenInput.trim()) { setFeedback(t("dijon.quiz.written.empty")); return }
    updateSession((current) => submitWrittenQuizAnswer(current, cardKey(selected), writtenInput))
    setWrittenInput(null)
    setReviewVisible((previous) => ({ ...previous, [reviewKey]: false }))
    setFeedback(t("dijon.quiz.written.submitted"))
  }
  const reviewWritten = (accepted: boolean) => {
    if (!selected || writtenAnswer?.status !== "pending") return
    updateSession((current) => reviewWrittenQuizAnswer(current, cardKey(selected), accepted))
    setFeedback(t(accepted ? "dijon.quiz.written.accepted" : "dijon.quiz.written.rejected"))
  }
  const resetCard = () => { if (selected) updateSession((current) => resetQuizCard(current, cardKey(selected))); setFeedback(""); setInput(""); setWrittenInput(null); setReviewVisible((previous) => ({ ...previous, [reviewKey]: false })) }
  const nextCard = () => {
    if (!selected || items.length < 2) return
    select(items[(items.indexOf(selected) + 1) % items.length].id)
  }
  const pickerCard = (rule: DijonRule, index: number) => {
    const revealed = solved(rule)
    const proposal = session.writtenAnswersById[cardKey(rule)]
    return <button key={rule.id} type="button" onClick={() => select(rule.id)} aria-current={selected?.id === rule.id ? "true" : undefined} className={`quiz-picker-card${selected?.id === rule.id ? " selected" : ""}`}>
      <span className="quiz-picker-copy"><span>{t("quiz.cardNumber", { number: index + 1 })}</span>{level === 1 && !revealed && <small>{t(`dijon.quiz.topics.${dijonQuizTopics[rule.id]}`)}</small>}{revealed && <strong>{rule.text}</strong>}{proposal && <><strong className="quiz-picker-proposal">{proposal.text}</strong><small>{t(`dijon.quiz.written.status.${proposal.status}`)}</small></>}{revealed && !proposal && <small>{rule.group} · {session.solutionsById[cardKey(rule)] ? t("quiz.solutionLabel") : t("quiz.completedLabel")}</small>}</span>
    </button>
  }

  return <div className="page-container dijon-quiz-page">
    <PageHeader eyebrow={t("common.localCode")} title={t("nav.dijonQuiz")} intro={t("dijon.quiz.intro")} />
    <p className="source-warning">{t("dijon.quiz.scope")}</p>
    <fieldset className="quiz-levels"><legend>{t("quiz.chooseLevel")}</legend><div>{LEVELS.map((value) => <button key={value} type="button" aria-pressed={level === value} className={level === value ? "selected" : ""} onClick={() => setLevel(value)}><strong>{t("quiz.level", { number: value })}</strong><span>{t(`dijon.quiz.level${value}`)}</span></button>)}</div></fieldset>
    <EmptyState empty={!items.length} />
    {selected && <><p className="result-count" aria-live="polite">{t("quiz.progress", { count: completed, total: items.length })}</p>
      <div className="quiz-layout"><nav className="quiz-picker" aria-label={t("quiz.chooseCard")}>
        {level === 3 ? items.map(pickerCard) : groups.map(([group, rules]) => {
          const groupKey = `${sessionKey}:${group}`
          const expanded = expandedGroups[groupKey] ?? selected?.group === group
          return <details key={group} className="quiz-group" open={expanded}><summary onClick={(event) => { event.preventDefault(); setExpandedGroups((previous) => ({ ...previous, [groupKey]: !expanded })) }}>{group} <span>{rules.length}</span></summary><div>{rules.map((rule) => pickerCard(rule, items.indexOf(rule)))}</div></details>
        })}
      </nav><section className="quiz-active" id="quiz-active">
        <p className="eyebrow">{t("quiz.activeCard")} · {t("quiz.cardNumber", { number: items.indexOf(selected) + 1 })}</p>
        {level === 1 && !done && <p className="dijon-quiz-topic">{t("dijon.quiz.topicLabel")}: <strong>{t(`dijon.quiz.topics.${dijonQuizTopics[selected.id]}`)}</strong></p>}
        {fields.map((field) => <p className="quiz-field" key={field.id}><span>{t(field.labelKey)}</span><strong>{field.provided || done ? field.value : maskText(field.value, knownWords, hints.filter((hint) => hint.field === field.id).map((hint) => hint.index))}</strong></p>)}
        {done && <><p className="quiz-complete" role="status">{t(solutionShown ? "quiz.solutionComplete" : "quiz.cardComplete")}</p><SourceBadge source={selected.source} /></>}
        <section className="dijon-written-answer" aria-label={t("dijon.quiz.written.title")}>
          <h3>{t("dijon.quiz.written.title")}</h3>
          <p className="small-note">{t("dijon.quiz.written.help")}</p>
          {writtenAnswer && <div className="dijon-written-proposal"><p className="eyebrow">{t(`dijon.quiz.written.status.${writtenAnswer.status}`)}</p><p>{writtenAnswer.text}</p></div>}
          {writtenAnswer?.status === "pending" && <div className="dijon-written-review"><Button type="button" variant="outline" onClick={() => setReviewVisible((previous) => ({ ...previous, [reviewKey]: true }))}>{t("dijon.quiz.written.compare")}</Button>{reviewVisible[reviewKey] && <><div className="dijon-written-reference"><p className="eyebrow">{t("dijon.quiz.written.reference")}</p><p>{selected.text}</p><SourceBadge source={selected.source} /></div><div className="dijon-written-decisions"><Button type="button" onClick={() => reviewWritten(true)}>{t("dijon.quiz.written.accept")}</Button><Button type="button" variant="outline" onClick={() => reviewWritten(false)}>{t("dijon.quiz.written.reject")}</Button></div></>}</div>}
          {writtenAnswer?.status !== "accepted" && <><label htmlFor="dijon-quiz-written">{t("dijon.quiz.written.inputLabel")}</label><Textarea id="dijon-quiz-written" value={writtenInput} maxLength={4000} onChange={(event) => setWrittenInput(event.target.value)} /><Button type="button" variant="outline" onClick={submitWritten}>{t("dijon.quiz.written.submit")}</Button></>}
        </section>
        <div className="quiz-controls"><label htmlFor="dijon-quiz-guess">{t("dijon.quiz.guessLabel")}</label><p id="dijon-quiz-guess-help" className="small-note">{t("dijon.quiz.guessHelp")}</p><div><Input ref={inputRef} id="dijon-quiz-guess" aria-describedby="dijon-quiz-guess-help" value={currentTransient.input} disabled={done} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); submit() } }} autoComplete="off" /><Button type="button" disabled={done} onClick={submit}>{t("quiz.submit")}</Button></div><div className="quiz-help"><Button type="button" variant="outline" disabled={done || !nextHint} onClick={addHint}>{t("quiz.hint")}</Button><Button type="button" variant="outline" disabled={done} onClick={showSolution}>{t("quiz.solution")}</Button></div><p role="status" aria-live="polite">{currentTransient.feedback}</p>{currentTransient.persistenceFailed && <p role="status" aria-live="polite">{t("quiz.persistenceUnavailable")}</p>}<div><Button type="button" variant="outline" onClick={resetCard}>{t("quiz.resetCard")}</Button><Button type="button" variant="outline" onClick={nextCard}>{t("quiz.nextCard")}</Button><Button type="button" variant="ghost" onClick={() => { updateSession((current) => resetQuiz(current)); setInput(""); setWrittenInput(null); setFeedback(""); setReviewVisible({}) }}>{t("quiz.resetAll")}</Button></div></div>
        <Link className="dijon-quiz-read" to="/dijon/particularites">{t("dijon.quiz.readRules")}</Link>
      </section></div>
    </>}
  </div>
}
