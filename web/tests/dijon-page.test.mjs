import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import ts from "typescript"
import { groupDijonParticularities } from "../src/data/dijon-particularities.ts"

const require = createRequire(import.meta.url)
const locale = JSON.parse(readFileSync(new URL("../src/locales/fr.json", import.meta.url), "utf8"))
const seed = JSON.parse(readFileSync(new URL("../../Database/seed/dijon.json", import.meta.url), "utf8"))
const items = seed.map((row) => ({ id: row.id, number: row.number, group: row.group_fr, text: row.text_fr, source: { status: row.source_status, edition: row.source_edition } }))
function t(key, options = {}) {
  const suffix = typeof options.count === "number" ? `_${options.count === 1 ? "one" : "other"}` : ""
  const value = `${key}${suffix}`.split(".").reduce((current, part) => current?.[part], locale) ?? key.split(".").reduce((current, part) => current?.[part], locale) ?? key
  return value.replace(/\{\{(\w+)\}\}/g, (_, name) => options[name] ?? `{{${name}}}`)
}
function nodes(root) {
  if (!root || typeof root !== "object") return []
  const children = Array.isArray(root.props?.children) ? root.props.children.flat(Infinity) : [root.props?.children]
  return [root, ...children.flatMap(nodes)]
}
function text(root) {
  if (Array.isArray(root)) return root.map(text).join("")
  if (root === null || root === undefined || typeof root === "boolean") return ""
  if (typeof root !== "object") return String(root)
  return text(root.props?.children)
}
const module = { exports: {} }
const source = readFileSync(new URL("../src/pages/DijonPage.tsx", import.meta.url), "utf8")
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 } }).outputText
const deps = {
  react: { useMemo: (callback) => callback(), useState: (initial) => [initial, () => {}] },
  "react-router-dom": { Link: "link" },
  "react-i18next": { useTranslation: () => ({ t, i18n: { language: "fr" } }) },
  "lucide-react": { ArrowRight: "arrow" },
  "@/components/catalogue": { CatalogSearch: "search", EmptyState: "empty", PageHeader: "header", SourceBadge: "source" },
  "@/hooks/useCatalogue": { useCatalogue: () => ({ items }) },
  "@/data/dijon-particularities": { groupDijonParticularities },
}
new Function("require", "module", "exports", compiled)((name) => deps[name] ?? require(name), module, module.exports)

test("Dijon page keeps all source entries, IUT and section-level inactive flags", () => {
  const tree = nodes(module.exports.default())
  const sections = tree.filter((node) => node.type === "section" && node.props.className === "dijon-section")
  assert.equal(sections.length, 13)
  assert.equal(tree.filter((node) => node.type === "li").length, 130, "all 130 source mentions stay readable")
  const iut = sections.find((section) => text(section.props.children[0]).includes("IUT"))
  assert.ok(iut)
  assert.equal(nodes(iut).filter((node) => node.type === "li").length, 8)
  assert.equal(nodes(iut).filter((node) => node.type === "ol" && node.props.className === "dijon-rule-list")[0].props.children.length, 1, "IUT counts as one particularity")
  assert.equal(tree.filter((node) => node.props.className === "dijon-group-flag").length, 2)
  assert.equal(tree.filter((node) => node.props.className === "dijon-rule-status").some((node) => text(node) === t("status.inactive")), false)
  assert.equal(tree.filter((node) => node.props.className === "dijon-rule-source").length, 130)
  assert.equal(tree.filter((node) => node.type === "p" && node.props.className === "dijon-results").map(text)[0], "123 particularités trouvées")
  assert.equal(tree.filter((node) => node.props.className === "eyebrow" && text(node).startsWith("Groupe ")).length, 0)
})
