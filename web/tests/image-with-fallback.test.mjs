import { after, before, test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { createInstance } from "i18next"
import { I18nextProvider } from "react-i18next"
import { createServer } from "vite"

let server
let ImageWithFallback

before(async () => {
  server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: "custom" })
  ;({ ImageWithFallback } = await server.ssrLoadModule("/src/components/image-with-fallback.tsx"))
})

after(async () => { await server?.close() })

async function renderImage(props, lang) {
  const locale = JSON.parse(readFileSync(new URL(`../src/locales/${lang}.json`, import.meta.url), "utf8"))
  const i18n = createInstance()
  await i18n.init({ lng: lang, resources: { [lang]: { translation: locale } }, interpolation: { escapeValue: false } })
  return renderToStaticMarkup(React.createElement(I18nextProvider, { i18n }, React.createElement(ImageWithFallback, props)))
}

for (const [lang, unavailable] of [["fr", "Image indisponible"], ["en", "Image unavailable"]]) {
  test(`${lang}: null and missing image URLs render an accessible localized fallback`, async () => {
    for (const url of [null, undefined]) {
      const html = await renderImage({ url }, lang)
      assert.match(html, new RegExp(`<span role="img" aria-label="${unavailable}">`))
      assert.match(html, /<svg[^>]*aria-hidden="true"/)
      assert.ok(!html.includes("<img"))
    }
  })
}

test("an available local image renders directly with alternative text and lazy loading", async () => {
  const html = await renderImage({ url: "/assets/emblem.png", alt: "Insigne de test", lazy: true }, "fr")
  assert.match(html, /<img src="\/assets\/emblem\.png"/)
  assert.match(html, /alt="Insigne de test"/)
  assert.match(html, /loading="lazy"/)
})

test("catalogue and quiz image containers preserve their CSS dimensions and fit", () => {
  const css = readFileSync(new URL("../src/index.css", import.meta.url), "utf8")
  assert.match(css, /\.catalog-image\s*\{[^}]*height:\s*180px/s)
  assert.match(css, /\.catalog-image img\s*\{[^}]*width:\s*100%[^}]*height:\s*100%[^}]*object-fit:\s*contain/s)
  assert.match(css, /\.quiz-image\s*\{[^}]*height:\s*160px/s)
  assert.match(css, /\.quiz-image img\s*\{[^}]*width:\s*100%[^}]*height:\s*100%[^}]*object-fit:\s*contain/s)
})
