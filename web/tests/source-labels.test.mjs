import { test } from "node:test"
import assert from "node:assert/strict"
import { sourceLabels, sourceReferenceKey } from "../src/components/source-labels.ts"

test("national references translate for display without changing provenance", () => {
  const source = { document: "Code national de la Faluche", edition: "137e anniversaire (2025)", article: "VIII et annexe 4.a", scope: "national", status: "current" }
  assert.equal(sourceLabels(source, "fr"), source)
  const en = sourceLabels(source, "en-GB")
  assert.equal(en.document, "National Code of the Faluche")
  assert.equal(en.edition, "137th anniversary (2025)")
  assert.equal(en.article, "VIII and annex 4.a")
  assert.equal(source.article, "VIII et annexe 4.a")
})

test("Dijon and historical editions retain their date and version", () => {
  const local = sourceLabels({ document: "Particularités Dijon", edition: "15/10/2025", scope: "dijon", status: "local" }, "en")
  assert.equal(local.document, "Dijon particularities")
  assert.equal(local.edition, "15/10/2025")
  const historical = sourceLabels({ document: "Code national de la Faluche", edition: "136e anniversaire (2024)" }, "en")
  assert.equal(historical.edition, "136th anniversary (2024)")
})

test("Dijon reference stays localized by the API and keeps its original French locator", () => {
  const source = { document: "Particularités Dijon", edition: "15/10/2025", article: "Medicine, second list, badges, rule 1", articleOriginal: "Médecine, règle 1", scope: "dijon", status: "local", page: 5 }
  assert.equal(sourceLabels(source, "en").article, source.article)
  assert.equal(sourceLabels(source, "en").articleOriginal, "Médecine, règle 1")
  assert.equal(sourceReferenceKey(source), "common.reference")
  assert.equal(sourceReferenceKey({ scope: "national" }), "common.article")
})
