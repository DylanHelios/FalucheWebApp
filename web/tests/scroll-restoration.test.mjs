import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import ts from "typescript"

const source = readFileSync(new URL("../src/components/layout/Layout.tsx", import.meta.url), "utf8")
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    jsx: ts.JsxEmit.ReactJSX,
    target: ts.ScriptTarget.ES2022,
  },
}).outputText

function makeHarness(initialPath = "/insignes") {
  let location = { pathname: initialPath, search: "", hash: "" }
  let navigationType = "POP"
  let hookIndex = 0
  const hooks = []
  const effects = []
  const scrollCalls = []
  let focusCalls = 0
  const activeElement = { focus() { focusCalls++ } }
  const history = { scrollRestoration: "auto" }
  const jsx = (type, props) => ({ type, props })
  const modules = {
    react: {
      Fragment: "fragment", Suspense: "suspense",
      useRef(initial) {
        const index = hookIndex++
        hooks[index] ??= { current: initial }
        return hooks[index]
      },
      useLayoutEffect(callback, dependencies) {
        const index = hookIndex++
        const previous = hooks[index]
        if (!previous || dependencies.some((value, i) => !Object.is(value, previous[i]))) {
          hooks[index] = dependencies
          effects.push(callback)
        }
      },
    },
    "react/jsx-runtime": { jsx, jsxs: jsx },
    "react-router-dom": {
      Link: "link", Outlet: "outlet",
      useLocation: () => location,
      useNavigationType: () => navigationType,
    },
    "react-i18next": { useTranslation: () => ({ t: (key) => key }) },
    "@/components/ui/sidebar": { SidebarTrigger: "sidebar-trigger" },
    "@/components/app-sidebar": { AppSidebar: "app-sidebar" },
    "@/site-map": { getBreadcrumbs: () => [] },
  }
  const module = { exports: {} }
  new Function("require", "module", "exports", "window", "document", compiled)(
    (name) => {
      assert.ok(name in modules, `unexpected dependency: ${name}`)
      return modules[name]
    },
    module, module.exports,
    { scrollTo: (options) => scrollCalls.push(options), history },
    { activeElement, querySelector: () => activeElement, getElementById: () => activeElement },
  )

  function render(nextLocation = location, nextNavigationType = navigationType) {
    location = nextLocation
    navigationType = nextNavigationType
    hookIndex = 0
    module.exports.default()
    const pendingEffects = effects.splice(0)
    for (const callback of pendingEffects) callback()
    return pendingEffects
  }
  function navigate(url, action = "PUSH") {
    const parsed = new URL(url, "http://localhost")
    return render({ pathname: parsed.pathname, search: parsed.search, hash: parsed.hash }, action)
  }
  render()
  return { navigate, render, scrollCalls, history, get focusCalls() { return focusCalls } }
}

test("initial deep link does not override browser scrolling or focus", () => {
  const layout = makeHarness("/insignes/region")
  assert.deepEqual(layout.scrollCalls, [])
  assert.equal(layout.history.scrollRestoration, "auto")
  assert.equal(layout.focusCalls, 0)
})

for (const action of ["PUSH", "REPLACE"]) {
  test(`${action} to a different page resets both axes instantly, once`, () => {
    const layout = makeHarness()
    const callbacks = layout.navigate("/emblemes", action)
    assert.deepEqual(layout.scrollCalls, [{ top: 0, left: 0, behavior: "instant" }])
    // React StrictMode can run the effect setup a second time.
    for (const callback of callbacks) callback()
    layout.render()
    assert.equal(layout.scrollCalls.length, 1)
    assert.equal(layout.focusCalls, 0)
    assert.equal(layout.history.scrollRestoration, "auto")
  })
}

test("POP leaves history restoration intact, and the following PUSH still resets", () => {
  const layout = makeHarness()
  layout.navigate("/emblemes", "POP")
  assert.deepEqual(layout.scrollCalls, [])
  assert.equal(layout.history.scrollRestoration, "auto")
  layout.navigate("/insignes")
  assert.equal(layout.scrollCalls.length, 1)
})

test("query-only, hash-only and repeated pathname navigation preserve scroll", () => {
  const layout = makeHarness()
  layout.navigate("/insignes?category=region")
  layout.navigate("/insignes?category=region#main-content")
  layout.navigate("/insignes?category=region#catalogue", "REPLACE")
  layout.navigate("/insignes", "REPLACE")
  assert.deepEqual(layout.scrollCalls, [])
  assert.equal(layout.focusCalls, 0)
})

test("a different destination with a hash preserves anchor scrolling and focus", () => {
  const layout = makeHarness()
  layout.navigate("/emblemes#main-content")
  assert.deepEqual(layout.scrollCalls, [])
  assert.equal(layout.focusCalls, 0)
  layout.navigate("/emblemes")
  assert.deepEqual(layout.scrollCalls, [], "removing the hash on the same page also preserves scrolling")
  layout.navigate("/dijon")
  assert.equal(layout.scrollCalls.length, 1, "the next distinct page without a hash resets normally")
})
