import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import React from "react"
import { createInstance } from "i18next"
import ts from "typescript"
import { readBrowserPreference, writeBrowserPreference } from "../src/lib/browser-storage.ts"

const require = createRequire(import.meta.url)
const storage = { readBrowserPreference, writeBrowserPreference }

// Execute the actual consumer modules, keeping i18next and JSX real. React
// hooks are controlled only to inspect theme state, effects and UI callbacks.
function load(path, dependencies) {
  const module = { exports: {} }
  const source = readFileSync(new URL(path, import.meta.url), "utf8")
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText
  new Function("require", "module", "exports", compiled)((name) => dependencies[name] ?? require(name), module, module.exports)
  return module.exports
}

function environment(mode, preferences = {}) {
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, "window")
  const previousDocument = Object.getOwnPropertyDescriptor(globalThis, "document")
  const values = new Map(Object.entries(preferences))
  const classes = new Set()
  const document = { documentElement: { lang: "", classList: { remove: (...items) => items.forEach((item) => classes.delete(item)), add: (item) => classes.add(item) } } }
  const browser = { document, matchMedia: () => ({ matches: true }) }
  if (mode === "getter-denied") {
    Object.defineProperty(browser, "localStorage", { get: () => { throw new Error("Storage access denied") } })
  } else if (mode !== "storage-absent") {
    browser.localStorage = {
      getItem: (key) => {
        if (mode === "read-denied") throw new Error("Read denied")
        return values.get(key) ?? null
      },
      setItem: (key, value) => {
        if (mode === "write-denied") throw new Error("Write denied")
        values.set(key, value)
      },
    }
  }
  if (mode === "window-absent") {
    delete globalThis.window
    delete globalThis.document
  } else {
    Object.defineProperty(globalThis, "window", { configurable: true, value: browser })
    Object.defineProperty(globalThis, "document", { configurable: true, value: document })
  }
  return {
    values, classes, document,
    restore: () => {
      for (const [key, descriptor] of [["window", previousWindow], ["document", previousDocument]]) {
        if (descriptor) Object.defineProperty(globalThis, key, descriptor)
        else delete globalThis[key]
      }
    },
  }
}

function loadLanguage() {
  const instance = createInstance()
  const translations = Object.fromEntries(["en", "fr"].map((lang) => [`./locales/${lang}.json`, JSON.parse(readFileSync(new URL(`../src/locales/${lang}.json`, import.meta.url), "utf8"))]))
  const { default: i18n } = load("../src/i18n.ts", {
    i18next: instance, "./lib/browser-storage": storage, ...translations,
  })
  const { LanguageSwitcher } = load("../src/components/language-switcher.tsx", {
    "react-i18next": { useTranslation: () => ({ i18n }) },
    "@/lib/browser-storage": storage,
    "@/components/ui/button": { Button: "button" },
    "@/components/ui/dropdown-menu": Object.fromEntries(["DropdownMenu", "DropdownMenuContent", "DropdownMenuItem", "DropdownMenuTrigger"].map((name) => [name, name])),
  })
  return {
    i18n,
    choose: (lang) => {
      const items = LanguageSwitcher().props.children[1].props.children
      items[lang === "en" ? 0 : 1].props.onClick()
    },
  }
}

function loadTheme(props = {}) {
  let state
  let initialized = false
  let effect
  let dependencies
  let cleanup
  let nextEffect
  let nextDependencies
  const { ThemeProvider } = load("../src/components/theme-provider.tsx", {
    "@/lib/browser-storage": storage,
    react: {
      ...React,
      useState: (initialize) => {
        if (!initialized) { state = initialize(); initialized = true }
        return [state, (value) => { state = value }]
      },
      useEffect: (callback, deps) => { nextEffect = callback; nextDependencies = deps },
    },
  })
  return {
    render: () => {
      const value = ThemeProvider({ children: null, ...props }).props.value
      if (!dependencies || nextDependencies.some((dependency, index) => !Object.is(dependency, dependencies[index]))) {
        cleanup?.()
        effect = nextEffect
        dependencies = nextDependencies
        cleanup = effect()
      }
      return value
    },
    replayEffects: () => { cleanup?.(); cleanup = effect() },
    unmount: () => { cleanup?.(); cleanup = undefined; dependencies = undefined },
  }
}

function observableMedia(matches = true) {
  const queries = []
  const listeners = new Set()
  const added = []
  const removed = []
  const media = {
    matches,
    addEventListener: (type, callback) => {
      assert.equal(type, "change")
      added.push(callback)
      listeners.add(callback)
    },
    removeEventListener: (type, callback) => {
      assert.equal(type, "change")
      removed.push(callback)
      assert.ok(listeners.delete(callback), "cleanup removes the subscribed callback from the same query")
    },
  }
  window.matchMedia = (query) => {
    queries.push(query)
    return media
  }
  return {
    media, queries, listeners, added, removed,
    change: (matches) => {
      media.matches = matches
      for (const listener of [...listeners]) listener({ matches, media: "(prefers-color-scheme: dark)" })
    },
  }
}

for (const mode of ["normal", "window-absent", "storage-absent", "getter-denied", "read-denied", "write-denied"]) {
  test(`${mode}: language initializes and real switcher retains EN/FR for the session`, async () => {
    const env = environment(mode)
    try {
      const language = loadLanguage()
      assert.equal(language.i18n.language, "fr")
      if (mode !== "window-absent") assert.equal(env.document.documentElement.lang, "fr")
      for (const lang of ["en", "fr"]) {
        assert.doesNotThrow(() => language.choose(lang))
        await Promise.resolve()
        assert.equal(language.i18n.language, lang)
        assert.ok(language.i18n.t("common.search"))
        if (mode !== "window-absent") assert.equal(env.document.documentElement.lang, lang)
        if (mode === "normal" || mode === "read-denied") assert.equal(env.values.get("faluche-language"), lang)
        else assert.equal(env.values.has("faluche-language"), false)
      }
    } finally { env.restore() }
  })

  test(`${mode}: real theme provider retains light/dark changes with the application default`, () => {
    const env = environment(mode)
    try {
      const provider = loadTheme({ defaultTheme: "dark", storageKey: "faluche-theme" })
      assert.equal(provider.render().theme, "dark")
      if (mode !== "window-absent") assert.deepEqual([...env.classes], ["dark"])
      for (const theme of ["light", "dark"]) {
        assert.doesNotThrow(() => provider.render().setTheme(theme))
        assert.equal(provider.render().theme, theme)
        if (mode !== "window-absent") assert.deepEqual([...env.classes], [theme])
        if (mode === "normal" || mode === "read-denied") assert.equal(env.values.get("faluche-theme"), theme)
        else assert.equal(env.values.has("faluche-theme"), false)
      }
    } finally { env.restore() }
  })
}

for (const [stored, expected] of [["en", "en"], ["fr", "fr"], ["EN", "fr"], ["invalid", "fr"], ["", "fr"]]) {
  test(`language preference ${JSON.stringify(stored)} restores ${expected} and html.lang`, () => {
    const env = environment("normal", { "faluche-language": stored })
    try {
      const { i18n } = loadLanguage()
      assert.equal(i18n.language, expected)
      assert.equal(env.document.documentElement.lang, expected)
      i18n.changeLanguage(expected === "en" ? "fr" : "en")
      assert.equal(env.document.documentElement.lang, i18n.language)
    } finally { env.restore() }
  })
}

for (const stored of ["light", "dark", "system", "invalid", "LIGHT", ""]) {
  test(`theme preference ${JSON.stringify(stored)} is validated and custom key preserved`, () => {
    const env = environment("normal", { "custom-theme": stored, "faluche-theme": "light" })
    try {
      const provider = loadTheme({ defaultTheme: "dark", storageKey: "custom-theme" })
      const expected = ["light", "dark", "system"].includes(stored) ? stored : "dark"
      assert.equal(provider.render().theme, expected)
      assert.deepEqual([...env.classes], [expected === "system" ? "dark" : expected])
      provider.render().setTheme("light")
      assert.equal(env.values.get("custom-theme"), "light")
      assert.equal(provider.render().theme, "light")
    } finally { env.restore() }
  })
}

test("isolated theme provider defaults to system when storage cannot be read", () => {
  const env = environment("getter-denied")
  try {
    assert.equal(loadTheme().render().theme, "system")
    assert.deepEqual([...env.classes], ["dark"])
  } finally { env.restore() }
})

test("persisted system theme follows OS changes and unsubscribes when choosing an explicit theme", () => {
  const env = environment("normal", { "faluche-theme": "system" })
  try {
    const media = observableMedia()
    const provider = loadTheme({ defaultTheme: "dark", storageKey: "faluche-theme" })
    assert.equal(provider.render().theme, "system")
    assert.deepEqual([...env.classes], ["dark"])
    assert.equal(media.listeners.size, 1)
    assert.deepEqual(media.queries, ["(prefers-color-scheme: dark)"])

    for (const [matches, expected] of [[false, "light"], [true, "dark"]]) {
      media.change(matches)
      assert.deepEqual([...env.classes], [expected])
      assert.equal(provider.render().theme, "system")
    }
    assert.equal(media.added.length, 1, "unchanged theme does not resubscribe on render")
    assert.equal(env.values.get("faluche-theme"), "system", "OS changes do not overwrite the system preference")

    provider.render().setTheme("light")
    assert.equal(provider.render().theme, "light")
    assert.equal(media.listeners.size, 0)
    assert.equal(media.removed[0], media.added[0])
    media.change(true)
    assert.deepEqual([...env.classes], ["light"])

    provider.render().setTheme("system")
    assert.equal(provider.render().theme, "system")
    assert.deepEqual([...env.classes], ["dark"])
    assert.equal(media.listeners.size, 1)
    provider.unmount()
    assert.equal(media.listeners.size, 0)
    assert.equal(media.removed[1], media.added[1])
    media.change(false)
    assert.deepEqual([...env.classes], ["dark"], "unmounted provider no longer changes the document")
  } finally { env.restore() }
})

test("choosing dark while using the system theme removes the OS listener", () => {
  const env = environment("normal", { "faluche-theme": "system" })
  try {
    const media = observableMedia(false)
    const provider = loadTheme({ storageKey: "faluche-theme" })
    provider.render()
    assert.deepEqual([...env.classes], ["light"])
    assert.equal(media.listeners.size, 1)

    provider.render().setTheme("dark")
    assert.equal(provider.render().theme, "dark")
    assert.deepEqual([...env.classes], ["dark"])
    assert.equal(media.listeners.size, 0)
    assert.equal(media.removed[0], media.added[0])

    media.change(false)
    assert.deepEqual([...env.classes], ["dark"], "later OS changes do not override the explicit dark choice")
    assert.equal(env.values.get("faluche-theme"), "dark")
    provider.unmount()
  } finally { env.restore() }
})

for (const theme of ["light", "dark"]) {
  test(`explicit ${theme} theme never reads or subscribes to OS preferences`, () => {
    const env = environment("normal", { "faluche-theme": theme })
    try {
      const media = observableMedia(theme !== "dark")
      const provider = loadTheme({ storageKey: "faluche-theme" })
      assert.equal(provider.render().theme, theme)
      media.change(theme === "dark")
      assert.deepEqual([...env.classes], [theme])
      assert.equal(media.queries.length, 0)
      assert.equal(media.listeners.size, 0)
      provider.unmount()
      assert.equal(media.removed.length, 0)
    } finally { env.restore() }
  })
}

test("StrictMode effect replay cleans the original query and leaves one active subscription", () => {
  const env = environment("normal")
  try {
    const firstMedia = observableMedia()
    const provider = loadTheme()
    provider.render()
    const secondMedia = observableMedia(false)
    provider.replayEffects()
    assert.equal(firstMedia.listeners.size, 0)
    assert.equal(firstMedia.removed[0], firstMedia.added[0])
    assert.equal(secondMedia.listeners.size, 1)
    assert.deepEqual([...env.classes], ["light"])
    firstMedia.change(true)
    assert.deepEqual([...env.classes], ["light"])
    secondMedia.change(true)
    assert.deepEqual([...env.classes], ["dark"])
    provider.unmount()
    assert.equal(secondMedia.listeners.size, 0)
    assert.equal(secondMedia.removed[0], secondMedia.added[0])
  } finally { env.restore() }
})

test("system theme falls back to light when matchMedia is unavailable", () => {
  const env = environment("normal", { "faluche-theme": "system" })
  try {
    delete window.matchMedia
    const provider = loadTheme({ defaultTheme: "dark", storageKey: "faluche-theme" })
    assert.doesNotThrow(() => provider.render())
    assert.equal(provider.render().theme, "system")
    assert.deepEqual([...env.classes], ["light"])
    provider.render().setTheme("dark")
    provider.render()
    assert.deepEqual([...env.classes], ["dark"])
    assert.doesNotThrow(() => provider.unmount())
  } finally { env.restore() }
})

for (const missingMethod of ["addEventListener", "removeEventListener"]) {
  test(`system theme still initializes when MediaQueryList lacks ${missingMethod}`, () => {
    const env = environment("normal")
    try {
      const media = observableMedia(false)
      delete media.media[missingMethod]
      const provider = loadTheme()
      assert.doesNotThrow(() => provider.render())
      assert.deepEqual([...env.classes], ["light"])
      assert.equal(media.added.length, 0, "no subscription is created without both lifecycle methods")
      assert.doesNotThrow(() => provider.unmount())
    } finally { env.restore() }
  })
}
