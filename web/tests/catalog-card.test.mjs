import { after, before, test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { createInstance } from "i18next"
import { I18nextProvider } from "react-i18next"
import { createServer } from "vite"

let server
let CatalogCard
let SourceBadge
let PotagerHistoryPage

before(async () => {
  server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: "custom" })
  ;({ CatalogCard, SourceBadge } = await server.ssrLoadModule("/src/components/catalogue.tsx"))
  ;({ default: PotagerHistoryPage } = await server.ssrLoadModule("/src/pages/potager/PotagerHistoryPage.tsx"))
})

after(async () => { await server?.close() })

const entry = {
  id: "embleme-example",
  name: "Emblem name",
  discipline: "Discipline example",
  category: "satin",
  colors: ["Rouge", "Noir"],
  source: { document: "Code national de la Faluche", edition: "137e anniversaire (2025)", scope: "national", status: "current" },
}

async function renderCard(item, lang) {
  const locale = JSON.parse(readFileSync(new URL(`../src/locales/${lang}.json`, import.meta.url), "utf8"))
  const i18n = createInstance()
  await i18n.init({ lng: lang, resources: { [lang]: { translation: locale } }, interpolation: { escapeValue: false } })
  return renderToStaticMarkup(React.createElement(I18nextProvider, { i18n }, React.createElement(CatalogCard, { item })))
}

for (const [lang, label, velvet] of [["fr", "Matière", "Velours"], ["en", "Material", "Velvet"]]) {
  for (const [material, value] of [["satin", "Satin"], ["velours", velvet], ["variable", "Variable"]]) {
    test(`${lang}: emblem material ${material} stays distinct from discipline, category and colors`, async () => {
      const html = await renderCard({ ...entry, material }, lang)
      assert.match(html, new RegExp(`${label}: ${value}`))
      assert.match(html, /Discipline example/)
      assert.match(html, /Rouge · Noir/)
      assert.equal((html.match(/data-slot="badge"/g) ?? []).length, 1)
    })
  }
  test(`${lang}: insignia without material has no material badge`, async () => {
    const html = await renderCard({ ...entry, discipline: null, category: "gm", material: null, colors: [] }, lang)
    assert.ok(!html.includes(`${label}:`))
    assert.ok(!html.includes("data-slot=\"badge\""))
  })
}

test("false insignia retain their label and explanation without visible source lines", async () => {
  const html = await renderCard({
    ...entry,
    id: "insigne-autodecerne-chameau-a-l-endroit",
    name: "Chameau",
    meaning: "Célibataire",
    iconography: "Le motif représente un dromadaire.",
    iconographySource: "Manuel Ségura, 1994",
  }, "fr")
  assert.match(html, /Célibataire/)
  assert.match(html, /Faux insigne:/)
  assert.match(html, /dromadaire/)
  assert.doesNotMatch(html, /Manuel Ségura, 1994/)
  assert.doesNotMatch(html, /Code national de la Faluche/)
})

test("pierced Bacchus keeps the false insignia label", async () => {
  const html = await renderCard({
    ...entry,
    id: "insigne-autodecerne-bacchus-troue",
    name: "Bacchus troué",
    iconography: "Le motif est un Gambrinus.",
  }, "fr")
  assert.match(html, /Faux insigne:/)
  assert.match(html, /Gambrinus/)
})

test("other catalogue entries retain their regular iconography label", async () => {
  const html = await renderCard({ ...entry, iconography: "Une carte." }, "fr")
  assert.match(html, /Représentation de l’insigne:/)
})

for (const lang of ["fr", "en"]) {
  test(`${lang}: all 130 Dijon references render localized with original French accessible`, async () => {
    const rows = JSON.parse(readFileSync(new URL("../../Database/seed/dijon.json", import.meta.url), "utf8"))
    const locale = JSON.parse(readFileSync(new URL(`../src/locales/${lang}.json`, import.meta.url), "utf8"))
    const i18n = createInstance()
    await i18n.init({ lng: lang, resources: { [lang]: { translation: locale } }, interpolation: { escapeValue: false } })
    for (const row of rows) {
      const source = { document: row.source_document, edition: row.source_edition, article: row[`source_article_${lang}`], articleOriginal: row.source_article, scope: "dijon", status: row.source_status, page: row.source_page }
      const html = renderToStaticMarkup(React.createElement(I18nextProvider, { i18n }, React.createElement(SourceBadge, { source })))
      assert.ok(html.includes(`${locale.common.reference} ${source.article}`), row.id)
      assert.ok(html.includes(`p. ${source.page}`), row.id)
      assert.ok(html.includes("15/10/2025"), row.id)
      assert.ok(!html.includes(`${locale.common.article} ${source.article}`), row.id)
      if (source.articleOriginal !== source.article) {
        assert.ok(html.includes(`<summary>${locale.common.originalReference}</summary>${source.articleOriginal}`), row.id)
      }
    }
  })
  test(`${lang}: national SourceBadge keeps article prefix and edition 137`, async () => {
    const locale = JSON.parse(readFileSync(new URL(`../src/locales/${lang}.json`, import.meta.url), "utf8"))
    const i18n = createInstance()
    await i18n.init({ lng: lang, resources: { [lang]: { translation: locale } }, interpolation: { escapeValue: false } })
    const source = { ...entry.source, article: "VIII et annexe 4.a" }
    const html = renderToStaticMarkup(React.createElement(I18nextProvider, { i18n }, React.createElement(SourceBadge, { source })))
    assert.ok(html.includes(lang === "fr" ? "article VIII et annexe 4.a" : "article VIII and annex 4.a"))
    assert.ok(html.includes(lang === "fr" ? "137e anniversaire" : "137th anniversary"))
    assert.ok(!html.includes("<details"))
  })

  test(`${lang}: potager national and Dijon sources are separately attributed`, async () => {
    const locale = JSON.parse(readFileSync(new URL(`../src/locales/${lang}.json`, import.meta.url), "utf8"))
    const i18n = createInstance()
    await i18n.init({ lng: lang, resources: { [lang]: { translation: locale } }, interpolation: { escapeValue: false } })
    const { MemoryRouter } = await import("react-router-dom")
    const html = renderToStaticMarkup(React.createElement(MemoryRouter, null,
      React.createElement(I18nextProvider, { i18n }, React.createElement(PotagerHistoryPage))))
    assert.ok(html.includes(locale.stories.potagerNationalAnnex))
    assert.ok(html.includes(locale.stories.potagerLocalSource))
    assert.ok(html.includes(lang === "fr" ? "Code national de la Faluche" : "National Code of the Faluche"))
    assert.ok(html.includes(lang === "fr" ? "Code de la faluche Sciences Dijon" : "Sciences Dijon Faluche code"))
    assert.ok(html.includes("p. 45"))
    assert.ok(!html.includes("deux traditions distinctes"))
  })
}
