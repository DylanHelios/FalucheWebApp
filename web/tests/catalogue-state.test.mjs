import { after, before, test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { createInstance } from "i18next"
import { I18nextProvider } from "react-i18next"
import { createServer } from "vite"

let server
let EmptyState

before(async () => {
  server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: "custom" })
  ;({ EmptyState } = await server.ssrLoadModule("/src/components/catalogue.tsx"))
})

after(async () => { await server?.close() })

async function renderState(props, lang = "fr") {
  const locale = JSON.parse(readFileSync(new URL(`../src/locales/${lang}.json`, import.meta.url), "utf8"))
  const i18n = createInstance()
  await i18n.init({ lng: lang, resources: { [lang]: { translation: locale } }, interpolation: { escapeValue: false } })
  return renderToStaticMarkup(React.createElement(
    I18nextProvider,
    { i18n },
    React.createElement(EmptyState, props),
  ))
}

test("empty catalogue state explains that there are no results", async () => {
  const html = await renderState({ empty: true })

  assert.match(html, /rien à afficher/)
  assert.doesNotMatch(html, /role="status"|role="alert"|Réessayer|Chargement des données/)
})

test("non-empty catalogue renders no empty state panel", async () => {
  assert.equal(await renderState({ empty: false }), "")
})
