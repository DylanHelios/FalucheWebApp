import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import ts from "typescript"
import * as dijonQuiz from "../src/data/dijon-quiz.ts"
import * as quizLogic from "../src/pages/quiz/quiz-logic.ts"
import * as quizSession from "../src/pages/quiz/quiz-session.ts"

const require = createRequire(import.meta.url)
const locale = JSON.parse(readFileSync(new URL("../src/locales/fr.json", import.meta.url), "utf8"))
const seed = JSON.parse(readFileSync(new URL("../../Database/seed/dijon.json", import.meta.url), "utf8"))
const iut = seed.filter((row) => row.group_fr === seed.find((item) => item.id === "dijon-iut-extra").group_fr)
const items = iut.map((row) => ({ id: row.id, number: row.number, group: row.group_fr, text: row.text_fr, source: { status: row.source_status } }))

function jsx(type, props) { return { type, props: props ?? {} } }
function nodes(root) {
  if (Array.isArray(root)) return root.flatMap(nodes)
  if (!root || typeof root !== "object") return []
  const children = Array.isArray(root.props?.children) ? root.props.children : [root.props?.children]
  return [root, ...children.flatMap(nodes)]
}
function text(root) {
  if (Array.isArray(root)) return root.map(text).join("")
  if (root === null || root === undefined || typeof root === "boolean") return ""
  if (typeof root !== "object") return String(root)
  return text(root.props?.children)
}
function t(key, options = {}) {
  const parts = key.split(".")
  const parent = parts.slice(0, -1).reduce((current, part) => current?.[part], locale)
  const suffix = options.count === 1 ? "_one" : "_other"
  const value = (typeof options.count === "number" ? parent?.[`${parts.at(-1)}${suffix}`] : undefined)
    ?? parts.reduce((current, part) => current?.[part], locale) ?? key
  return String(value).replace(/\{\{(\w+)\}\}/g, (_, name) => options[name] ?? `{{${name}}}`)
}

test("Dijon IUT is one reading particularity but eight independent quiz cards", () => {
  const hookValues = []
  let hookIndex = 0
  const react = {
    useMemo: (callback) => callback(),
    useRef: () => ({ current: null }),
    useState(initial) {
      const index = hookIndex++
      if (!(index in hookValues)) hookValues[index] = typeof initial === "function" ? initial() : initial
      return [hookValues[index], (next) => { hookValues[index] = typeof next === "function" ? next(hookValues[index]) : next }]
    },
  }
  const modules = {
    react,
    "react/jsx-runtime": { jsx, jsxs: jsx },
    "react-i18next": { useTranslation: () => ({ t, i18n: { language: "fr" } }) },
    "react-router-dom": { Link: "link" },
    "@/components/ui/button": { Button: "button" },
    "@/components/ui/input": { Input: "input" },
    "@/components/ui/textarea": { Textarea: "textarea" },
    "@/components/catalogue": { EmptyState: "empty", PageHeader: "header", SourceBadge: "source" },
    "@/hooks/useCatalogue": { useCatalogue: () => ({ items }) },
    "@/data/dijon-quiz": dijonQuiz,
    "./quiz-logic": quizLogic,
    "./quiz-session": quizSession,
  }
  const module = { exports: {} }
  const source = readFileSync(new URL("../src/pages/quiz/DijonQuiz.tsx", import.meta.url), "utf8")
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 } }).outputText
  new Function("require", "module", "exports", compiled)((name) => modules[name] ?? require(name), module, module.exports)
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, "window")
  Object.defineProperty(globalThis, "window", { configurable: true, value: {} })
  const render = () => { hookIndex = 0; return nodes(module.exports.default()) }
  const find = (type, predicate = () => true) => render().find((node) => node.type === type && predicate(node))
  const click = (label) => find("button", (node) => text(node) === label).props.onClick()
  const fields = () => render().filter((node) => node.type === "p" && node.props.className === "quiz-field").map(text).join(" ")
  try {
    assert.equal(items.length, 8)
    assert.equal(render().filter((node) => node.type === "button" && node.props.className?.includes("quiz-picker-card")).length, 8, "the eight IUT mentions are separate cards")
    assert.equal(render().filter((node) => node.type === "details").length, 1, "level 1 groups by filière")
    assert.ok(find("p", (node) => node.props.className === "dijon-quiz-topic"), "level 1 shows the theme")
    click(t("quiz.level", { number: 2 }) + t("dijon.quiz.level2"))
    assert.equal(render().filter((node) => node.type === "details").length, 1, "level 2 keeps the filière")
    assert.equal(find("p", (node) => node.props.className === "dijon-quiz-topic"), undefined, "level 2 hides the theme")
    click(t("quiz.level", { number: 3 }) + t("dijon.quiz.level3"))
    assert.equal(render().filter((node) => node.type === "details").length, 0, "level 3 has no filière list")
    assert.ok(!fields().includes(items[0].group), "level 3 masks the filière")
    find("input", (node) => node.props.id === "dijon-quiz-guess").props.onChange({ target: { value: "circulaire, blanc et motinventé" } })
    click(t("quiz.submit"))
    assert.ok(fields().includes("circulaire"), "sentence reveals a correct word")
    assert.ok(fields().includes("blanc"), "one submission reveals several words")
    assert.ok(!fields().includes("motinventé"), "unknown words are ignored")
    assert.ok(render().some((node) => node.props.role === "status" && text(node) === t("dijon.quiz.feedback.wordsFound", { count: 2 })))
    const before = fields()
    click(t("quiz.hint"))
    assert.notEqual(fields(), before, "hint reveals one letter")
    click(t("quiz.solution"))
    assert.ok(fields().includes(items[0].text), "solution reveals the source text")
    assert.ok(text(find("button", (node) => node.props.className?.includes("quiz-picker-card"))).includes(items[0].text), "completed card shows the answer")
    assert.match(text(find("p", (node) => node.props.className === "result-count")), /1 \/ 8$/)
    click(t("quiz.nextCard"))
    assert.ok(!fields().includes(items[1].text), "the next IUT answer remains hidden")
    assert.match(text(find("p", (node) => node.props.className === "result-count")), /1 \/ 8$/, "the next IUT card is still unsolved")
    click(t("quiz.hint"))
    click(t("quiz.resetCard"))
    assert.match(text(find("p", (node) => node.props.className === "result-count")), /1 \/ 8$/, "resetting the second card keeps the first solution")
    render().find((node) => node.type === "button" && node.props.className?.includes("quiz-picker-card")).props.onClick()
    assert.ok(fields().includes(items[0].text), "the first IUT solution remains available")
    click(t("quiz.nextCard"))
    click(t("dijon.quiz.written.submit"))
    assert.equal(find("div", (node) => node.props.className === "dijon-written-proposal"), undefined, "an empty written answer is not submitted")
    find("textarea", (node) => node.props.id === "dijon-quiz-written").props.onChange({ target: { value: "Je pense que le liseré est violet." } })
    click(t("dijon.quiz.written.submit"))
    assert.ok(text(find("div", (node) => node.props.className === "dijon-written-proposal")).includes("Je pense que le liseré est violet."))
    assert.ok(text(find("div", (node) => node.props.className === "dijon-written-proposal")).includes(t("dijon.quiz.written.status.pending")))
    assert.ok(text(find("button", (node) => node.props.className?.includes("quiz-picker-card") && node.props["aria-current"] === "true")).includes(t("dijon.quiz.written.status.pending")), "the card selector shows the pending answer")
    assert.match(text(find("p", (node) => node.props.className === "result-count")), /1 \/ 8$/, "a pending answer does not increase progress")
    assert.ok(!fields().includes(items[1].text), "submitting a phrase does not reveal the source answer")
    click(t("dijon.quiz.written.compare"))
    assert.ok(text(find("div", (node) => node.props.className === "dijon-written-reference")).includes(items[1].text))
    click(t("dijon.quiz.written.reject"))
    assert.match(text(find("p", (node) => node.props.className === "result-count")), /1 \/ 8$/)
    assert.ok(text(find("div", (node) => node.props.className === "dijon-written-proposal")).includes(t("dijon.quiz.written.status.rejected")))
    find("textarea", (node) => node.props.id === "dijon-quiz-written").props.onChange({ target: { value: "Liseré violet avec IUT iq." } })
    click(t("dijon.quiz.written.submit"))
    click(t("dijon.quiz.written.compare"))
    click(t("dijon.quiz.written.accept"))
    assert.match(text(find("p", (node) => node.props.className === "result-count")), /2 \/ 8$/, "self-validation completes only the reviewed IUT card")
    click(t("quiz.nextCard"))
    assert.equal(find("div", (node) => node.props.className === "dijon-written-proposal"), undefined, "the next IUT card has no submitted phrase")
  } finally {
    if (previousWindow) Object.defineProperty(globalThis, "window", previousWindow)
    else delete globalThis.window
  }
})
