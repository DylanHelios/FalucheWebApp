import { after, before, test } from "node:test"
import assert from "node:assert/strict"
import { createServer } from "vite"

let server
let getLocalCatalogue
let siteRoutes
let eligibleQuizItems

before(async () => {
  server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: "custom" })
  ;({ getLocalCatalogue } = await server.ssrLoadModule("/src/data/local-catalogue.ts"))
  ;({ siteRoutes } = await server.ssrLoadModule("/src/site-map.ts"))
  ;({ eligibleQuizItems } = await server.ssrLoadModule("/src/pages/quiz/quiz-logic.ts"))
})

after(async () => { await server?.close() })

test("national catalogues are read locally and localized without an API", () => {
  const badgesFr = getLocalCatalogue({ kind: "insignes" }, "fr")
  const badgesEn = getLocalCatalogue({ kind: "insignes" }, "en")
  const emblems = getLocalCatalogue({ kind: "emblemes", category: "velours" }, "en")

  assert.equal(badgesFr.length, 108)
  assert.equal(badgesFr.find((item) => item.id === "insigne-autodecerne-appareil-photo").name, "Appareil photo")
  assert.equal(badgesEn.find((item) => item.id === "insigne-autodecerne-appareil-photo").name, "Camera")
  assert.ok(emblems.length > 0)
  assert.ok(emblems.every((item) => item.material === "velours"))
  const gmInsignes = getLocalCatalogue({ kind: "insignes", category: "gm" }, "fr")
  assert.ok(gmInsignes.length > 0)
  assert.equal(gmInsignes.every((item) => item.category === "gm"), true)
})

test("annex history stays outside quizzes and visual notes reach both catalogues", () => {
  const historical = getLocalCatalogue({ kind: "insignes", category: "historique" }, "fr")
  assert.equal(historical.length, 13)
  assert.ok(historical.every((item) => item.source.status === "historical"))
  assert.equal(eligibleQuizItems(historical).length, 0)
  const camel = getLocalCatalogue({ kind: "insignes", category: "autodecerne" }, "fr").find((item) => item.id === "insigne-autodecerne-chameau-a-l-endroit")
  const piercedBacchus = getLocalCatalogue({ kind: "insignes", category: "autodecerne" }, "fr").find((item) => item.id === "insigne-autodecerne-bacchus-troue")
  const geography = getLocalCatalogue({ kind: "emblemes", category: "satin" }, "en").find((item) => item.id === "embleme-geographie")
  assert.match(camel.iconography, /dromadaire/)
  assert.match(piercedBacchus.iconography, /Gambrinus/)
  assert.match(geography.iconography, /planisphere/)
  assert.ok([camel, piercedBacchus, geography].every((item) => item.iconographySource))
})

test("VPE CROUS badge keeps its stable ID with the corrected bilingual name", () => {
  const id = "insigne-elu-etoile-doree-sur-moivre-rouge"
  const french = getLocalCatalogue({ kind: "insignes", category: "elu" }, "fr")
  const english = getLocalCatalogue({ kind: "insignes", category: "elu" }, "en")

  assert.equal(french.find((item) => item.id === id)?.name, "Étoile dorée sur ruban rouge")
  assert.equal(english.find((item) => item.id === id)?.name, "Gold star on red ribbon")
})

test("Dijon and local image paths are available without API requests", () => {
  const rules = getLocalCatalogue({ kind: "dijon" }, "en")
  const badges = getLocalCatalogue({ kind: "insignes" }, "fr")
  const illustrated = badges.find((item) => item.imageUrl)

  assert.equal(rules.length, 130)
  assert.match(rules[0].text, /Velvet ribbons/)
  assert.ok(illustrated.imageUrl.startsWith("/"))
  assert.doesNotMatch(illustrated.imageUrl, /\/api\//)
  assert.equal(badges.find((item) => item.id === "insigne-autodecerne-bacchus-troue").source.status, "conflict")
})

test("every catalogue category declared by a route has matching local seed entries", () => {
  const routes = siteRoutes.filter((route) => route.page.type === "catalogue")

  for (const route of routes) {
    const { kind, category } = route.page
    const items = getLocalCatalogue(category ? { kind, category } : { kind }, "fr")
    assert.ok(items.length > 0, `${route.path} has local seed entries`)
  }
})

test("national source pages for LAS and PASS reach the local catalogue output", () => {
  const variableEmblems = getLocalCatalogue({ kind: "emblemes", category: "variable" }, "fr")
  const las = variableEmblems.find((item) => item.id === "embleme-las")
  const pass = variableEmblems.find((item) => item.id === "embleme-pass")

  assert.equal(las.source.page, 5)
  assert.equal(pass.source.page, 5)
})

test("bachelor RNCP scope is localized and the unverified DUT emblem stays out of quizzes", () => {
  const french = getLocalCatalogue({ kind: "emblemes", category: "satin" }, "fr")
  const english = getLocalCatalogue({ kind: "emblemes", category: "satin" }, "en")
  const dutFr = french.find((item) => item.id === "embleme-dut")
  const dutEn = english.find((item) => item.id === "embleme-dut")

  assert.equal(french.find((item) => item.id === "embleme-bachelor")?.discipline, "Bachelor (au RNCP)")
  assert.equal(english.find((item) => item.id === "embleme-bachelor")?.discipline, "RNCP-listed bachelor’s degree")
  assert.equal(dutFr?.source.status, "review")
  assert.equal(dutEn?.source.status, "review")
  assert.equal(dutEn?.name, "Letters DUT")
  assert.ok(dutFr?.meaning?.includes("ne précise pas d’emblème DUT"))
  assert.ok(dutEn?.meaning?.includes("does not specify a DUT emblem"))
  assert.ok(!eligibleQuizItems(french).some((item) => item.id === "embleme-dut"))
})

test("Dijon flask wording is available in the local English catalogue", () => {
  const rules = getLocalCatalogue({ kind: "dijon" }, "en")
  const laboratory = rules.find((item) => item.id === "dijon-sciences-humaines-lettres-et-langues-22")

  assert.equal(laboratory?.text, "Flask and retort: at least one year as a laboratory worker.")
  assert.equal(laboratory?.source.page, 4)
})

test("cursus letters use the code 137 case and do not show mismatched uppercase images", () => {
  const french = getLocalCatalogue({ kind: "insignes", category: "circulaire" }, "fr")
  const english = getLocalCatalogue({ kind: "insignes", category: "circulaire" }, "en")
  const eFr = french.find((item) => item.id === "insigne-circulaire-e")
  const eEn = english.find((item) => item.id === "insigne-circulaire-e")
  const aFr = french.find((item) => item.id === "insigne-circulaire-a")
  const aEn = english.find((item) => item.id === "insigne-circulaire-a")

  assert.equal(eFr?.name, "« e »")
  assert.equal(eEn?.name, "Letter e")
  assert.equal(aFr?.name, "« a »")
  assert.equal(aEn?.name, "Letter a")
  assert.equal(eFr?.imageUrl, null)
  assert.equal(aFr?.imageUrl, null)
})
