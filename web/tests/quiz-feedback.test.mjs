import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import ts from "typescript"

const require = createRequire(import.meta.url)
const locales = Object.fromEntries(["fr", "en"].map((lang) => [
  lang,
  JSON.parse(readFileSync(new URL(`../src/locales/${lang}.json`, import.meta.url), "utf8")),
]))

function jsx(type, props) {
  return { type, props: props ?? {} }
}

function renderTree(node) {
  if (Array.isArray(node)) return node.flatMap(renderTree)
  if (node === null || node === undefined || typeof node === "boolean") return []
  if (typeof node !== "object") return [{ type: "#text", text: String(node) }]
  if (typeof node.type === "function") return renderTree(node.type(node.props))
  const children = Array.isArray(node.props?.children) ? node.props.children : [node.props?.children]
  return [node, ...children.flatMap(renderTree)]
}

function textContent(node) {
  if (Array.isArray(node)) return node.map(textContent).join("")
  if (node === null || node === undefined || typeof node === "boolean") return ""
  if (typeof node !== "object") return String(node)
  if (typeof node.type === "function") return textContent(node.type(node.props))
  return textContent(node.props?.children)
}

function loadTsModule(path) {
  const module = { exports: {} }
  const source = readFileSync(new URL(path, import.meta.url), "utf8")
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText
  new Function("require", "module", "exports", compiled)(require, module, module.exports)
  return module.exports
}

function makeHarness(kind, lang, storageMode) {
  const hookValues = []
  let hookIndex = 0
  const react = {
    useMemo: (callback) => callback(),
    useRef: (() => {
      const ref = { current: null }
      return () => ref
    })(),
    useState(initial) {
      const index = hookIndex++
      if (!(index in hookValues)) hookValues[index] = typeof initial === "function" ? initial() : initial
      return [hookValues[index], (next) => {
        hookValues[index] = typeof next === "function" ? next(hookValues[index]) : next
      }]
    },
  }
  const t = (key, options = {}) => {
    const value = key.split(".").reduce((current, part) => current?.[part], locales[lang]) ?? key
    return typeof value === "string"
      ? value.replace(/\{\{(\w+)\}\}/g, (_, name) => options[name] ?? `{{${name}}}`)
      : value
  }
  const catalogItem = kind === "emblemes"
    ? { id: "medecine", name: "Caducée", meaning: "", discipline: "Médecine", category: "velours", material: "velours", colors: ["Rouge"], source: { status: "current" } }
    : { id: "amour", name: "Cœur", meaning: "Amour", discipline: "", category: "autodecerne", material: null, colors: [], source: { status: "current" } }
  const Button = (props) => jsx("button", props)
  const Input = (props) => jsx("input", props)
  const modules = {
    react,
    "react/jsx-runtime": { jsx, jsxs: jsx },
    "react-i18next": { useTranslation: () => ({ t, i18n: { language: lang } }) },
    "lucide-react": { ImageOff: "image-off" },
    "@/components/ui/button": { Button },
    "@/components/ui/input": { Input },
    "@/components/catalogue": {
      EmptyState: "empty-state", PageHeader: "page-header", SourceBadge: "source-badge",
    },
    "@/components/image-with-fallback": { ImageWithFallback: "image-with-fallback" },
    "@/hooks/useCatalogue": { useCatalogue: () => ({ items: [catalogItem] }) },
    "@/types/Catalogue": loadTsModule("../src/types/Catalogue.ts"),
    "@/pages/quiz/quiz-logic": loadTsModule("../src/pages/quiz/quiz-logic.ts"),
    "@/pages/quiz/quiz-session": loadTsModule("../src/pages/quiz/quiz-session.ts"),
  }
  const module = { exports: {} }
  const source = readFileSync(new URL("../src/components/quiz/CatalogueQuiz.tsx", import.meta.url), "utf8")
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 },
  }).outputText
  new Function("require", "module", "exports", compiled)((name) => modules[name] ?? require(name), module, module.exports)

  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, "window")
  const storage = storageMode === "write-denied"
    ? {
      getItem() { return null },
      setItem() { throw new Error("storage blocked") },
    }
    : undefined
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: storageMode === "getter-denied"
      ? { get localStorage() { throw new Error("storage blocked") } }
      : storageMode === "missing"
        ? {}
        : { localStorage: storage },
  })

  function render() {
    hookIndex = 0
    return renderTree(module.exports.default({ kind }))
  }
  function find(type, predicate = () => true) {
    return render().find((node) => node.type === type && predicate(node))
  }
  function input(value) {
    find("input", (node) => node.props.id === "quiz-guess").props.onChange({ target: { value } })
  }
  function selectCard() {
    find("button", (node) => node.props.className?.includes("quiz-picker-card")).props.onClick()
  }
  function submit() {
    find("button", (node) => textContent(node.props.children) === t("quiz.submit")).props.onClick()
  }
  function statuses() {
    return render().filter((node) => node.type === "p" && node.props.role === "status").map(textContent)
  }
  function progress() {
    return textContent(find("p", (node) => node.props.className === "result-count"))
  }
  function answerWords() {
    const logic = modules["@/pages/quiz/quiz-logic"]
    const categoryLabel = t(`categories.${catalogItem.category}`)
    const materialLabel = t(`categories.${catalogItem.material ?? ""}`)
    return [...new Set(logic.quizFieldDescriptors(catalogItem, kind, categoryLabel, materialLabel, 1).filter((field) => !field.provided).flatMap((field) => logic.tokens(field.value)))]
  }
  function chooseLevel(value) {
    find("button", (node) => textContent(node.props.children).startsWith(t("quiz.level", { number: value }))).props.onClick()
  }
  function clickLabel(key) {
    find("button", (node) => textContent(node.props.children) === t(key)).props.onClick()
  }
  function fields() {
    return render().filter((node) => node.type === "p" && node.props.className === "quiz-field").map((node) => textContent(node.props.children[1]))
  }
  function images() {
    return render().filter((node) => node.type === "image-with-fallback")
  }
  function groups() {
    return render().filter((node) => node.type === "details")
  }
  function restore() {
    if (previousWindow) Object.defineProperty(globalThis, "window", previousWindow)
    else delete globalThis.window
  }
  return { answerWords, catalogItem, chooseLevel, clickLabel, fields, find, groups, images, input, progress, render, restore, selectCard, statuses, submit, t }
}

for (const kind of ["emblemes", "insignes"]) {
  for (const lang of ["fr", "en"]) {
    for (const storageMode of ["missing", "getter-denied", "write-denied"]) {
      test(`${kind} quiz ${lang}: feedback, in-memory progress and warning with ${storageMode} storage`, () => {
        const quiz = makeHarness(kind, lang, storageMode)
        try {
          const warning = quiz.t("quiz.persistenceUnavailable")
          quiz.selectCard()
          assert.ok(quiz.statuses().includes(warning), "storage warning is announced")
          assert.match(quiz.progress(), /0 \/ 1$/, "card starts incomplete")

          quiz.input("absent")
          quiz.submit()
          assert.deepEqual(quiz.statuses(), [quiz.t("quiz.noMatch"), warning])

          quiz.input("")
          quiz.submit()
          assert.deepEqual(quiz.statuses(), [quiz.t("quiz.oneWord"), warning])

          quiz.input(quiz.answerWords()[0])
          quiz.submit()
          assert.deepEqual(quiz.statuses(), [quiz.t("quiz.correct"), warning])
          assert.match(quiz.progress(), /0 \/ 1$/, "a correct word is retained without completing the card")

          // A repeated guess is rejected from the live session even though no
          // browser storage is available to restore it from.
          quiz.input(quiz.answerWords()[0])
          quiz.submit()
          assert.deepEqual(quiz.statuses(), [quiz.t("quiz.alreadyTried"), warning])

          for (const word of quiz.answerWords().slice(1)) {
            quiz.input(word)
            quiz.submit()
            assert.ok(quiz.statuses().includes(warning), "persistence warning stays visible while progress changes in memory")
          }
          assert.match(quiz.progress(), /1 \/ 1$/, "completing the card updates progress in memory")
          assert.ok(quiz.statuses().includes(quiz.t("quiz.cardComplete")), "completion is announced")
          assert.ok(quiz.statuses().includes(warning), "completion feedback and persistence warning remain simultaneous")

          findResetButton(quiz)
          assert.match(quiz.progress(), /0 \/ 1$/, "reset also updates in-memory progress without storage")
        } finally {
          quiz.restore()
        }
      })
    }
  }
}

function findResetButton(quiz) {
  quiz.find("button", (node) => textContent(node.props.children) === quiz.t("quiz.resetCard")).props.onClick()
}

for (const kind of ["emblemes", "insignes"]) {
  for (const lang of ["fr", "en"]) {
    test(`${kind} quiz ${lang}: level clues, one-letter hint, solution and completed picker`, () => {
      const quiz = makeHarness(kind, lang, "missing")
      try {
        assert.equal(quiz.groups().length, 1, "level 1 has a collapsible category group")
        assert.equal(quiz.groups()[0].props.open, true)
        quiz.find("summary").props.onClick({ preventDefault() {} })
        assert.equal(quiz.groups()[0].props.open, false, "group can be collapsed")
        assert.ok(quiz.images().length >= 1, "level 1 shows the image")
        quiz.chooseLevel(2)
        assert.equal(quiz.groups().length, 1, "level 2 keeps the category group")
        assert.equal(quiz.images().length, 0, "level 2 hides the image")
        quiz.chooseLevel(3)
        assert.equal(quiz.groups().length, 0, "level 3 has no category group")
        assert.equal(quiz.images().length, 0, "level 3 hides the image")
        assert.ok(!quiz.fields().join(" ").includes(quiz.t(`categories.${quiz.catalogItem.category}`)), "level 3 hides the category value")
        const before = quiz.fields().join(" ")
        quiz.clickLabel("quiz.hint")
        const after = quiz.fields().join(" ")
        assert.notEqual(after, before, "one letter is revealed")
        assert.ok(after.includes("_"), "the full answer remains hidden")
        quiz.clickLabel("quiz.solution")
        assert.match(quiz.progress(), /1 \/ 1$/, "solution resolves the card")
        assert.ok(quiz.images().length >= 1, "resolved card shows its image")
        assert.ok(textContent(quiz.find("button", (node) => node.props.className?.includes("quiz-picker-card"))).includes(quiz.catalogItem.name), "resolved picker card shows the name")
        assert.ok(quiz.statuses().includes(quiz.t("quiz.solutionComplete")))
        findResetButton(quiz)
        assert.match(quiz.progress(), /0 \/ 1$/, "reset clears hints and solution")
      } finally {
        quiz.restore()
      }
    })
  }
}
