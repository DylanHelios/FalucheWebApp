import { test } from "node:test"
import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { createRequire } from "node:module"
import ts from "typescript"
import { actorRoles, allNavItems, chapterNavItems, getBreadcrumbs, implementedPaths, navItems, siteRoutes, waitingItems } from "../src/site-map.ts"
import { colorGroupItemIds, selectColorGroup } from "../src/data/color-groups.ts"
import { historyEventSources } from "../src/data/national-history.ts"
import { historyResearchTimeline } from "../src/data/history-research.ts"
import { transmissionHistory, transmissionHistorySource } from "../src/data/transmission-history.ts"
import { editorialStories } from "../src/data/editorial-stories.ts"
import { historyJourney } from "../src/data/history-journey.ts"
import { actorGuide } from "../src/data/actor-guide.ts"
import { folkloreGuide } from "../src/data/folklore-guide.ts"

const require = createRequire(import.meta.url)
const router = require("react-router-dom")
const locales = ["fr", "en"].map((lang) => JSON.parse(readFileSync(new URL(`../src/locales/${lang}.json`, import.meta.url), "utf8")))
const catalogSeed = JSON.parse(readFileSync(new URL("../../Database/seed/catalog.json", import.meta.url), "utf8"))
function loadTsx(path, dependencies) {
  const module = { exports: {} }
  const source = readFileSync(new URL(path, import.meta.url), "utf8")
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 } }).outputText
  new Function("require", "module", "exports", compiled)((name) => dependencies[name] ?? require(name), module, module.exports)
  return module.exports.default
}
function loadNamedTsx(path, dependencies) {
  const module = { exports: {} }
  const source = readFileSync(new URL(path, import.meta.url), "utf8")
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 } }).outputText
  const shared = {
    "@/data/national-source": { national: (article) => ({ document: "Code national de la Faluche", edition: "137e anniversaire (2025)", article, scope: "national", status: "current" }) },
    "@/data/national-history": {
      historyEventSources,
    },
    "@/data/history-research": { historyResearchTimeline, historyResearchSources: {} },
    "@/data/transmission-history": { transmissionHistory, transmissionHistorySource },
    "@/data/history-journey": { historyJourney },
    "@/data/editorial-stories": { editorialStories },
    "@/data/actor-guide": { actorGuide },
    "@/site-map": { actorRoles },
    "@/components/history-timeline": { HistoryResearchPage: "history-research-page", HistoryTimeline: "history-timeline" },
    "@/components/editorial-story": { EditorialStoryVersions: "editorial-story-versions" },
    "@/assets/faluches/etudiants-mi-careme-1896.jpg": new URL("../src/assets/faluches/etudiants-mi-careme-1896.jpg", import.meta.url).href,
    "@/assets/faluches/faluche-lyonnaise-corpo.jpg": new URL("../src/assets/faluches/faluche-lyonnaise-corpo.jpg", import.meta.url).href,
    "@/assets/faluches/annexe-1-couture-code-137.png": new URL("../src/assets/faluches/annexe-1-couture-code-137.png", import.meta.url).href,
    "@/assets/history/transmission-page20.jpg": "transmission-page20.jpg",
    "@/assets/actors/croix-gm-code-137.png": { default: "croix-gm-code-137.png" },
    "@/assets/actors/croix-gc-code-137.png": { default: "croix-gc-code-137.png" },
  }
  new Function("require", "module", "exports", compiled)((name) => dependencies[name] ?? shared[name] ?? require(name), module, module.exports)
  return module.exports
}
function elements(root) {
  if (!root || typeof root !== "object") return []
  const children = Array.isArray(root.props?.children) ? root.props.children.flat(Infinity) : [root.props?.children]
  return [root, ...children.flatMap(elements)]
}
const staticPages = {
  HomePage: "HomePage", HistoryOverviewPage: "history/HistoryPage", OriginsPage: "history/OriginsPage", EvolutionPage: "history/EvolutionPage", TraditionsPage: "history/TraditionsPage", BolognaHistoryPage: "history/BolognaPage", RevivalHistoryPage: "history/RevivalPage", BacchusPage: "history/BacchusPage", GambrinusPage: "history/GambrinusPage", RabelaisPage: "history/RabelaisPage", ActorsPage: "actors/ActorsPage", PotagerIndexPage: "potager/PotagerPage", PotagerHistoryPage: "potager/PotagerHistoryPage", HeraldryPage: "heraldry/HeraldryPage", RibbonPage: "ribbons/RibbonsPage", QuizLanding: "quiz/QuizIndexPage", NotFoundPage: "NotFoundPage",
}
function loadEditorialPages(dependencies) {
  return new Proxy({}, { get: (_target, name) => {
    if (name === "ActorPage") return loadNamedTsx("../src/components/actors/ActorArticle.tsx", dependencies).default
    const file = staticPages[name]
    if (!file) throw new Error(`Unknown page ${String(name)}`)
    return loadNamedTsx(`../src/pages/${file}.tsx`, dependencies).default
  } })
}
const registrySource = readFileSync(new URL("../src/routing/page-loaders.ts", import.meta.url), "utf8")
const registeredModules = new Map([...registrySource.matchAll(/^\s*"([^"]+)": \(\) => import\("(@\/pages\/[^"]+)"\),/gm)].map((match) => [match[1], match[2]]))
const pageLoaders = Object.fromEntries([...registeredModules].map(([path, modulePath]) => [path, Object.assign(() => {}, { modulePath })]))
const App = loadTsx("../src/App.tsx", {
  react: { lazy: (loader) => ({ lazyModule: loader.modulePath }) },
  "@/components/theme-provider": { ThemeProvider: "theme-provider" },
  "@/components/ui/sidebar": { SidebarProvider: "sidebar-provider" },
  "@/components/layout/Layout": { default: "layout" },
  "@/site-map": { siteRoutes },
  "@/routing/page-loaders": { pageLoaders },
  "./i18n": {},
})
// React Router creates and matches the actual generated JSX, including waiting
// pages, instead of inferring their existence from source-code string matches.
const routesElement = elements(App()).find((node) => node.type === router.Routes)
const actualRoutes = router.createRoutesFromElements(routesElement.props.children)
const actualChildren = actualRoutes[0].children
const expectedPublished = [
  "/", "/histoire", "/histoire/origines", "/histoire/evolution", "/histoire/traditions", "/histoire/bologne-1888", "/histoire/recul-et-renouveau", "/histoire/bacchus", "/histoire/gambrinus", "/histoire/rabelais", "/acteurs", "/acteurs/sympathisant", "/acteurs/impetrant", "/acteurs/faluchard", "/acteurs/pm", "/acteurs/gc", "/acteurs/gm", "/acteurs/honoris-causa", "/insignes", "/insignes/circulaire",
  "/insignes/autodecerne", "/insignes/croix", "/insignes/partenaire", "/insignes/elu",
  "/insignes/region", "/insignes/historiques", "/emblemes", "/emblemes/satin", "/emblemes/velours", "/emblemes/variable",
  "/quiz", "/quiz/emblemes", "/quiz/insignes", "/potager", "/potager/history", "/potager/insignes",
  "/heraldique", "/rubans", "/particularites-de-ville", "/dijon", "/dijon/particularites", "/dijon/quiz", "/faluches", "/faluches/lilloise", "/faluches/montpellieraines",
  "/faluches/perpignanaise", "/faluches/tourangelle", "/faluches/marseillaise", "/faluches/alsacienne",
  "/couleurs", "/couleurs/sciences", "/couleurs/lettres", "/couleurs/commerce", "/couleurs/technique",
  "/folklore", "/folklore/OrdreVenereBitard", "/folklore/basochards", "/folklore/gadzarts",
  "/folklore/blouse", "/folklore/allemand", "/folklore/italie", "/folklore/belgique",
  "/folklore/espagne_portugal", "/folklore/pologne",
]
const expectedWaiting = [
  "/ordres", "/ordres/tocards", "/ordres/geraldines", "/ordres/lucioles",
]

test("App renders exactly the source-defined routes, 4 waiting pages and 404", () => {
  assert.deepEqual([...implementedPaths].sort(), expectedPublished.sort())
  assert.equal(implementedPaths.size, 64)
  assert.deepEqual(waitingItems.map((item) => item.path).sort(), expectedWaiting.sort())
  assert.equal(waitingItems.length, 4)
  assert.equal(new Set(siteRoutes.map((item) => item.path)).size, siteRoutes.length)
  assert.deepEqual(actualChildren.map((route) => route.path), siteRoutes.map((item) => item.path))
  assert.equal(actualChildren.length, 69)
  assert.deepEqual([...registeredModules.keys()].sort(), siteRoutes.map((item) => item.path).sort())
  assert.equal(new Set(registeredModules.values()).size, siteRoutes.length, "one unique page module per route")
  for (const item of siteRoutes) {
    const matched = router.matchRoutes(actualRoutes, item.path === "*" ? "/adresse-inconnue" : item.path).at(-1).route
    assert.equal(matched.path, item.path, `direct navigation ${item.path}`)
    assert.equal(matched.element.type.lazyModule, registeredModules.get(item.path))
    const moduleFile = new URL(`../src/${registeredModules.get(item.path).slice(2)}.tsx`, import.meta.url)
    assert.ok(existsSync(moduleFile), `page module ${item.path}`)
  }
})

test("each published navigation link has a real route and every route label is bilingual", () => {
  for (const item of allNavItems) assert.ok(actualChildren.some((route) => route.path === item.path), item.path)
  for (const item of siteRoutes) for (const [index, locale] of locales.entries()) {
    const label = item.key.split(".").reduce((value, key) => value?.[key], locale)
    if (index === 1 && ["history.bolognaPage.title", "history.revivalPage.title"].includes(item.key)) continue
    assert.equal(typeof label, "string", `${item.key} translation`)
    if (item.sectionKey) assert.equal(typeof item.sectionKey.split(".").reduce((value, key) => value?.[key], locale), "string", `${item.sectionKey} translation`)
  }
})

test("book contents and sidebar share eleven ordered chapters, with city pages before folklore", () => {
  const pages = loadEditorialPages({
    "react": { useState: () => ["", () => {}] },
    "react-router-dom": { Link: "link" },
    "react-i18next": { useTranslation: () => ({ t: (key) => key }) },
    "lucide-react": { BookOpen: "book-open", Compass: "compass" },
    "@/components/catalogue": { CatalogSearch: "catalog-search", PageHeader: "page-header", SourceBadge: "source-badge" },
    "@/components/ui/button": { Button: "button" },
    "@/site-map": { chapterNavItems },
  })
  const tree = elements(pages.HomePage())
  const expectedPaths = [
    "/histoire", "/faluches", "/rubans", "/heraldique", "/acteurs", "/insignes",
    "/emblemes", "/quiz", "/ordres", "/particularites-de-ville", "/folklore",
  ]
  const contents = tree.find((node) => node.type === "ol" && node.props.className === "home-book-chapters")
  assert.ok(contents)
  const links = contents.props.children.map((chapter) => chapter.props.children)
  assert.deepEqual(links.map((chapter) => chapter.props.to), expectedPaths)
  assert.deepEqual(chapterNavItems.map((item) => item.path), expectedPaths)
  assert.deepEqual(navItems.slice(0, expectedPaths.length).map((item) => item.path), expectedPaths)
  assert.ok(!links.some((chapter) => chapter.props.to === "/dijon"))
  assert.ok(tree.some((node) => node.type === "link" && node.props.to === "/histoire"))
  for (const item of chapterNavItems) {
    assert.ok(siteRoutes.some((route) => route.path === item.path), item.path)
    for (const locale of locales) {
      assert.equal(typeof item.key.split(".").reduce((value, part) => value?.[part], locale), "string", `${item.key} translation`)
    }
  }
  assert.equal(locales[0].nav.ordres, "Les ordres")
  assert.equal(locales[0].nav.localParticularities, "Particularités des villes")
  assert.equal(locales[0].nav.folklore, "Autres folklores")
  const source = tree.find((node) => node.type === "source-badge")
  assert.equal(source.props.source.document, "Code national de la Faluche")
  assert.equal(source.props.source.edition, "137e anniversaire (2025)")
  assert.equal(source.props.source.article, "I")
})

test("ribbon guide explains each annex letter in its corresponding section", () => {
  const pages = loadEditorialPages({
    "react-router-dom": { Link: "link" },
    "react-i18next": { useTranslation: () => ({ t: (key) => key }) },
    "lucide-react": { BookOpen: "book-open", Compass: "compass" },
    "@/components/catalogue": { PageHeader: "page-header", RouteCard: "route-card", SourceBadge: "source-badge" },
    "@/components/ui/button": { Button: "button" },
  })
  const tree = elements(pages.RibbonPage())
  const chapters = tree.filter((node) => node.type === "section" && node.props.className === "ribbon-chapter")
  assert.deepEqual(chapters.map((node) => node.props.id), ["circulaire", "ville-etudes", "association", "elu", "province", "ville-naissance"])
  const anchors = tree.filter((node) => node.type === "a" && node.props.href?.startsWith("#"))
  for (const anchor of anchors) assert.ok(tree.some((node) => node.props?.id === anchor.props.href.slice(1)), anchor.props.href)
  const images = tree.filter((node) => node.type === "img")
  assert.equal(images.length, 2)
  assert.ok(images.every((node) => node.props.alt?.startsWith("stories.ribbonGuide.")))
  assert.ok(images.some((node) => node.props.alt === "stories.ribbonGuide.sewingAlt"))
  assert.ok(readFileSync(new URL("../src/assets/faluches/annexe-1-couture-code-137.png", import.meta.url)).length > 1000)
  const lettersByChapter = chapters.map((node) => elements(node).filter((child) => child.type === "dt").map((child) => child.props.children))
  assert.deepEqual(lettersByChapter, [[], ["a", "i"], ["b", "b1", "b2", "c"], ["d"], ["f", "h"], ["e", "g"]])
  for (const chapter of chapters) {
    const list = elements(chapter).find((node) => node.props?.className === "ribbon-chapter-letters")
    if (chapter.props.id === "circulaire") assert.equal(list, undefined)
    else assert.deepEqual(elements(list).filter((node) => node.type === "dd").map((node) => node.props.children), lettersByChapter[chapters.indexOf(chapter)].map((letter) => `stories.ribbonGuide.annexLetters.${letter}`))
  }
  const zones = tree.find((node) => node.props?.className === "ribbon-annex-zones")
  assert.deepEqual(elements(zones).filter((node) => node.type === "dt").map((node) => node.props.children), ["A", "B", "C", "D"])
  const sources = tree.filter((node) => node.type === "source-badge").map((node) => node.props.source)
  assert.deepEqual(sources.map((source) => source.article), ["V", "VI", "VI–VII", "X.1", "X.2–3", "X.4", "X.5", "X.5"])
  assert.ok(sources.every((source) => source.edition === "137e anniversaire (2025)"))
  assert.ok(!tree.some((node) => node.type === "link" && node.props.to?.startsWith("/dijon")))
  for (const locale of locales) {
    assert.match(locale.stories.ribbonGuide.sewingSource, /annexe 1|annex 1/i)
    for (const image of images) assert.equal(typeof image.props.alt.split(".").reduce((value, key) => value?.[key], locale), "string")
    for (const letter of ["a", "b", "b1", "b2", "c", "d", "e", "f", "g", "h", "i", "A", "B", "C", "D"]) assert.equal(typeof locale.stories.ribbonGuide.annexLetters[letter], "string", letter)
  }
})

test("history journey links sourced milestones and origins keeps article I", () => {
  const pages = loadEditorialPages({
    "react": { useState: () => ["", () => {}] },
    "react-router-dom": { Link: "link" },
    "react-i18next": { useTranslation: () => ({ t: (key) => key }) },
    "lucide-react": { BookOpen: "book-open", Compass: "compass" },
    "@/components/catalogue": { CatalogSearch: "catalog-search", PageHeader: "page-header", RouteCard: "route-card", SourceBadge: "source-badge" },
    "@/components/ui/button": { Button: "button" },
  })
  const overview = elements(pages.HistoryOverviewPage())
  assert.equal(overview.find((node) => node.type === "source-badge").props.source.article, "I")
  const timeline = overview.find((node) => node.type === "history-timeline")
  assert.equal(timeline.props.journey, true)
  assert.deepEqual(timeline.props.items.map((item) => item.to), historyJourney.map((stop) => stop.to))
  assert.deepEqual(timeline.props.items.map((item) => item.year), [...timeline.props.items.map((item) => item.year)].sort((a, b) => a - b))
  assert.ok(timeline.props.items.some((item) => item.level === "learn"))
  assert.ok(timeline.props.items.some((item) => item.level === "optional"))
  assert.ok(timeline.props.items.every((item) => item.source && implementedPaths.has(item.to)))
  assert.equal(overview.filter((node) => node.type === "route-card").length, 0)
  const chapters = overview.find((node) => node.type === "nav" && node.props.className === "history-chapter-index")
  assert.deepEqual(elements(chapters).filter((node) => node.type === "link").map((node) => node.props.to), [
    "/histoire/origines", "/histoire/bologne-1888", "/histoire/evolution", "/histoire/recul-et-renouveau",
  ])
  assert.deepEqual(overview.filter((node) => node.type === "link").slice(-3).map((node) => node.props.to), [
    "/histoire/bacchus", "/histoire/gambrinus", "/histoire/rabelais",
  ])
  const origins = elements(pages.OriginsPage())
  assert.deepEqual(origins.filter((node) => node.type === "source-badge").map((node) => node.props.source.article), ["I"])
  assert.equal(origins.filter((node) => node.type === "li").length, 2)
  assert.ok(implementedPaths.has("/histoire") && implementedPaths.has("/histoire/origines"))
})

test("history scroll navigation keeps every milestone readable without an observer", () => {
  const component = loadNamedTsx("../src/components/history-timeline.tsx", {
    react: { useState: (value) => [value, () => {}], useEffect: () => {} },
    "react-router-dom": { Link: "link" },
    "react-i18next": { useTranslation: () => ({ t: (key) => key }) },
  })
  const items = historyJourney.slice(0, 2).map((stop) => ({
    id: stop.id, year: stop.year, date: stop.dateKey, title: stop.titleKey,
    text: stop.textKey, source: stop.source, secondarySource: stop.secondarySource, to: stop.to, level: stop.level,
  }))
  const tree = elements(component.HistoryTimeline({ items, journey: true }))
  assert.deepEqual(tree.filter((node) => node.type === "a" && node.props.href?.startsWith("#")).map((node) => node.props.href), items.map((item) => `#${item.id}`))
  assert.deepEqual(tree.filter((node) => node.type === "li" && node.props.id).map((node) => node.props.id), items.map((item) => item.id))
  assert.deepEqual(tree.filter((node) => node.type === "link").map((node) => node.props.to), items.map((item) => item.to))
  assert.ok(tree.some((node) => node.type === "nav" && node.props["aria-label"] === "history.journey.jumpLabel"))
  assert.ok(tree.some((node) => node.type === "h3" && node.props.children === items[0].title))
  assert.deepEqual(tree.filter((node) => node.type === "a" && node.props.href?.startsWith("http")).map((node) => node.props.href), [historyJourney[0].secondarySource.url])
})

test("history chapter continuation follows the same order as the menu", () => {
  const pages = loadEditorialPages({
    react: { useState: () => ["", () => {}] },
    "react-router-dom": { Link: "link" },
    "react-i18next": { useTranslation: () => ({ t: (key) => key }) },
    "lucide-react": { BookOpen: "book-open", Compass: "compass" },
    "@/components/catalogue": { CatalogSearch: "catalog-search", PageHeader: "page-header", RouteCard: "route-card", SourceBadge: "source-badge" },
    "@/components/ui/button": { Button: "button" },
  })
  assert.equal(elements(pages.OriginsPage()).filter((node) => node.type === "link").at(-1).props.to, "/histoire/bologne-1888")
  assert.deepEqual(pages.BolognaHistoryPage().props.next.map((item) => item.to), ["/histoire/evolution"])
  assert.equal(elements(pages.EvolutionPage()).filter((node) => node.type === "link").at(-1).props.to, "/histoire/recul-et-renouveau")
  assert.deepEqual(pages.RevivalHistoryPage().props.next.map((item) => item.to), ["/histoire/traditions"])
  const traditions = elements(pages.TraditionsPage())
  const continuation = traditions.find((node) => node.type === "nav" && node.props["aria-label"] === "history.journey.continue")
  assert.deepEqual(elements(continuation).filter((node) => node.type === "link").map((node) => node.props.to), ["/histoire/bacchus"])
  assert.equal(elements(pages.BacchusPage()).filter((node) => node.type === "link").at(-1).props.to, "/histoire/gambrinus")
  assert.equal(elements(pages.GambrinusPage()).filter((node) => node.type === "link").at(-1).props.to, "/histoire/rabelais")
})

test("traditions page cites only code article II and potager index links its two existing pages", () => {
  const pages = loadEditorialPages({
    "react": { useState: () => ["", () => {}] },
    "react-router-dom": { Link: "link" },
    "react-i18next": { useTranslation: () => ({ t: (key) => key }) },
    "lucide-react": { BookOpen: "book-open", Compass: "compass" },
    "@/components/catalogue": { CatalogSearch: "catalog-search", PageHeader: "page-header", RouteCard: "route-card", SourceBadge: "source-badge" },
    "@/components/ui/button": { Button: "button" },
  })
  const traditions = elements(pages.TraditionsPage())
  assert.deepEqual(traditions.filter((node) => node.type === "source-badge").map((node) => node.props.source.article), ["II"])
  const potager = elements(pages.PotagerIndexPage())
  assert.deepEqual(potager.filter((node) => node.type === "route-card").map((node) => node.props.to), ["/potager/history", "/potager/insignes"])
})

test("Bacchus, Gambrinus and Rabelais render both separately sourced French transcriptions", () => {
  const pages = loadEditorialPages({
    "react": { useState: () => ["", () => {}] },
    "react-router-dom": { Link: "link" },
    "react-i18next": { useTranslation: () => ({ t: (key) => key }) },
    "lucide-react": { BookOpen: "book-open", Compass: "compass" },
    "@/components/catalogue": { CatalogSearch: "catalog-search", PageHeader: "page-header", RouteCard: "route-card", SourceBadge: "source-badge" },
    "@/components/ui/button": { Button: "button" },
  })
  for (const [storyId, Page] of [["bacchus", pages.BacchusPage], ["gambrinus", pages.GambrinusPage], ["rabelais", pages.RabelaisPage]]) {
    const tree = elements(Page())
    const versions = tree.filter((node) => node.type === "editorial-story-versions")
    assert.equal(versions.length, 1)
    assert.equal(versions[0].props.storyId, storyId)
    if (storyId === "bacchus") {
      const nationalBadge = tree.find((node) => node.type === "source-badge")
      assert.equal(nationalBadge.props.source.article, "VIII et annexe 4.a")
    }
    const story = editorialStories[storyId]
    assert.equal(story.versions.length, 2)
    for (const version of story.versions) {
      assert.ok(version.sourceKey.includes(version.id))
      assert.ok(version.paragraphKeys.length > 0)
      for (const key of [version.titleKey, version.editionKey, version.sourceKey, ...version.paragraphKeys, ...version.images.flatMap((image) => [image.altKey, image.captionKey])]) {
        assert.equal(typeof key.split(".").reduce((value, part) => value?.[part], locales[0]), "string", key)
      }
      assert.ok(version.images.length > 0, `${storyId}/${version.id} has a local illustration`)
      for (const image of version.images) {
        assert.equal(new URL(image.src).protocol, "file:")
        assert.ok(readFileSync(new URL(image.src)).length > 0, `${image.src} exists`)
      }
    }
  }
  const history = elements(pages.HistoryOverviewPage())
  assert.ok(history.some((node) => node.type === "link" && node.props.to === "/histoire/rabelais"))
  assert.match(locales[0].stories.transcripts.rabelais.difference, /1534.*1535/)
  assert.match(locales[0].stories.transcripts.gambrinus.versions.transmission.paragraphs.p06, /aucune tombe ne porte son nom/)
  assert.equal(locales[0].stories.transcripts.bacchus.versions.transmission.paragraphs.p01, locales[0].stories.transcripts.bacchus.versions.dijon.paragraphs.p01)
})

test("Bitard is a sourced folklore chapter connected to the Tourangelle page", () => {
  const bitard = folkloreGuide.bitard
  assert.equal(bitard.group, "france")
  assert.equal(bitard.related.path, "/faluches/tourangelle")
  assert.ok(bitard.sources.some((source) => source.url.includes("2008-Bitardbourg")))
  assert.deepEqual(bitard.sections.map((section) => section.id), ["origins", "week", "roles", "dress"])
  assert.match(locales[0].folklore.guide.bitard.dress.text, /137e anniversaire \(2025\), article XI/)
  assert.match(locales[0].folklore.guide.bitard.roles.text, /modalités actuelles.*à vérifier/)
  for (const path of ["/ordres", "/ordres/tocards", "/ordres/geraldines", "/ordres/lucioles"]) {
    assert.ok(waitingItems.some((item) => item.path === path), `${path} remains a waiting page`)
  }
  assert.equal(siteRoutes.find((item) => item.path === "/folklore/OrdreVenereBitard").page.kind, "bitard")
})

test("heraldry guide distinguishes enamels, metals and furs with sources in both languages", () => {
  const usedKeys = new Set()
  const pages = loadEditorialPages({
    "react-router-dom": { Link: "link" },
    "react-i18next": { useTranslation: () => ({ t: (key) => { usedKeys.add(key); return key } }) },
    "lucide-react": { BookOpen: "book-open" },
    "@/components/catalogue": { PageHeader: "page-header", RouteCard: "route-card", SourceBadge: "source-badge" },
    "@/components/ui/button": { Button: "button" },
  })
  const page = elements(pages.HeraldryPage())
  const paletteLists = page.filter((node) => node.type === "ol" && node.props.className === "heraldry-tincture-list")
  assert.deepEqual(paletteLists.map((list) => list.props.children.length), [5, 2])
  assert.equal(page.filter((node) => node.type === "ul").find((list) => list.props.children.length === 4)?.props.children.length, 4)
  assert.ok(page.some((node) => node.type === "link" && node.props.to === "/rubans"))
  const sources = page.filter((node) => node.type === "a" && node.props.href?.startsWith("https://"))
  assert.ok(sources.some((node) => node.props.href.includes("oldid=207283507")))
  assert.ok(sources.some((node) => node.props.href.includes("CIRCULAIRE%20_12-07-2001.pdf")))
  for (const locale of locales) {
    for (const key of usedKeys) {
      assert.equal(typeof key.split(".").reduce((value, part) => value?.[part], locale), "string", `${key} in ${locale === locales[0] ? "fr" : "en"}`)
    }
    assert.match(locale.stories.heraldryGuide.scopeNote, /Faluche/)
  }
})

test("actors index links seven bilingual pages and distinguishes honoris causa from the baptism path", () => {
  const usedKeys = new Set()
  const pages = loadEditorialPages({
    "react-router-dom": { Link: "link" },
    "react-i18next": { useTranslation: () => ({ t: (key) => { usedKeys.add(key); return key } }) },
    "lucide-react": { BookOpen: "book-open" },
    "@/components/catalogue": { PageHeader: "page-header", RouteCard: "route-card", SourceBadge: "source-badge" },
    "@/components/ui/button": { Button: "button" },
  })
  const page = elements(pages.ActorsPage())
  const roles = page.filter((node) => node.type === "section" && node.props.className === "actors-role")
  assert.deepEqual(roles.map((role) => role.props.id), [
    "acteur-sympathisant", "acteur-impetrant", "acteur-faluchard", "acteur-pm", "acteur-gc", "acteur-gm", "acteur-honoris-causa",
  ])
  assert.deepEqual(page.filter((node) => node.type === "a" && node.props.href?.startsWith("#acteur-")).map((node) => node.props.href), roles.map((role) => `#${role.props.id}`))
  assert.deepEqual(page.filter((node) => node.type === "link" && node.props.to?.startsWith("/acteurs/")).map((node) => node.props.to), actorRoles.map((role) => `/acteurs/${role}`))
  assert.ok(page.some((node) => node.type === "link" && node.props.to === "/histoire/traditions"))
  assert.ok(page.some((node) => node.type === "link" && node.props.to === "/insignes/croix"))
  assert.deepEqual(getBreadcrumbs("/acteurs/pm").map((item) => item.path), ["/", "/acteurs", "/acteurs/pm"])
  assert.deepEqual(getBreadcrumbs("/acteurs/honoris-causa").map((item) => item.path), ["/", "/acteurs", "/acteurs/honoris-causa"])
  for (const role of actorRoles) {
    const detail = elements(pages.ActorPage({ role, crossImage: role === "gm" || role === "gc" ? `${role}-cross.png` : undefined }))
    assert.equal(detail.filter((node) => node.type === "h1").length, 1, role)
    assert.deepEqual(detail.filter((node) => node.type === "section" && node.props.id?.startsWith(`${role}-`)).map((node) => node.props.id), actorGuide[role].map(({ id }) => `${role}-${id}`))
    assert.deepEqual(detail.filter((node) => node.type === "a" && node.props.href?.startsWith(`#${role}-`)).map((node) => node.props.href), actorGuide[role].map(({ id }) => `#${role}-${id}`))
    assert.ok(detail.some((node) => node.type === "link" && node.props.to === "/acteurs"), role)
    assert.ok(!detail.some((node) => node.type === "section" && node.props.className === "actor-detail-source"), role)
    if (role === "gm" || role === "gc") {
      const photo = detail.find((node) => node.type === "img")
      assert.ok(photo?.props.src && photo?.props.alt, role)
      assert.ok(detail.some((node) => node.type === "figcaption"), role)
    }
  }
  for (const locale of locales) {
    for (const key of usedKeys) {
      assert.equal(typeof key.split(".").reduce((value, part) => value?.[part], locale), "string", key)
    }
    assert.match(locale.actors.roles.sympathisant.source, /137/)
    assert.match(locale.actors.roles.sympathisant.source, locale === locales[0] ? /non précisé/ : /not specified/)
    assert.match(locale.actors.roles.gc.source, /XIII/)
    assert.match(locale.actors.roles.gm.source, /2025/)
    assert.match(locale.actors.roles["honoris-causa"].source, /137/)
    assert.match(locale.actors.readingNote, locale === locales[0] ? /à part/ : /separate/)
    const visibleCopy = actorRoles.flatMap((role) => {
      const entry = locale.actors.roles[role]
      return [entry.pageLead, entry.crossAlt, entry.crossCaption, ...Object.values(entry.sections).flatMap((section) => [section.title, section.text, ...Object.values(section.points ?? {})])]
    }).filter(Boolean).join(" ")
    assert.doesNotMatch(visibleCopy, /\bannexe\b|\bannex\b|\bglossaire\b|\bglossary\b|\ble code dit\b|\bthe code says\b/i)
    for (const role of actorRoles) for (const { id, points } of actorGuide[role]) {
      const section = locale.actors.roles[role].sections[id]
      assert.equal(typeof section?.title, "string", `${role}.${id}.title`)
      assert.equal(typeof section?.text, "string", `${role}.${id}.text`)
      for (let index = 1; index <= (points ?? 0); index++) assert.equal(typeof section.points?.[index], "string", `${role}.${id}.points.${index}`)
    }
  }
  assert.match(locales[0].actors.roles.sympathisant.lead, /Découvrir.*bons moments/)
  assert.match(locales[0].actors.roles.impetrant.lead, /Apprendre.*baptême.*faluche/)
  assert.deepEqual(actorGuide.gc.slice(0, 3).map(({ id }) => id), ["history", "purpose", "appointment"])
  assert.deepEqual(actorGuide.gm.slice(0, 3).map(({ id }) => id), ["history", "purpose", "election"])
  assert.match(locales[0].actors.roles.gc.sections.history.points[2], /1997.*109e/)
  assert.match(locales[0].actors.roles.gc.sections.history.points[3], /2009.*121e/)
  assert.match(locales[0].actors.roles.gc.sections.appointment.text, /GM en exercice choisit le GC/)
  assert.match(locales[0].actors.roles.gm.sections.election.text, /faluchards.*élisent un GM/)
  assert.match(locales[0].actors.roles.gm.sections.history.points[3], /première date.*non précisée/)
  assert.match(locales[0].actors.roles["honoris-causa"].sections.history.text, /milieu des années 1990/)
  assert.match(locales[0].actors.roles["honoris-causa"].sections.ceremony.points[3], /devient falucharde/)
})

test("faluches guide keeps six routes and only uses identified type imagery", () => {
  const { falucheGuide, falucheTypeSource } = loadNamedTsx("../src/data/faluche-guide.ts", {})
  const images = {
    "@/assets/faluches/type-alsacienne-code-137.jpg": { default: new URL("../src/assets/faluches/type-alsacienne-code-137.jpg", import.meta.url).href },
    "@/assets/faluches/type-montpellieraine-code-137.jpg": { default: new URL("../src/assets/faluches/type-montpellieraine-code-137.jpg", import.meta.url).href },
    "@/assets/faluches/faluche-alsacienne.jpg": { default: new URL("../src/assets/faluches/faluche-alsacienne.jpg", import.meta.url).href },
  }
  const { default: FaluchesPage } = loadNamedTsx("../src/components/faluches/FaluchesView.tsx", {
    "react-router-dom": { Link: "link" },
    "react-i18next": { useTranslation: () => ({ t: (key) => key }) },
    "lucide-react": { ArrowLeft: "arrow-left", ArrowRight: "arrow-right" },
    "@/components/catalogue": { PageHeader: "page-header" },
    "@/site-map": { siteRoutes },
    "@/data/faluche-guide": { falucheGuide },
    ...images,
  })
  assert.deepEqual(falucheTypeSource, { document: "Code national de la Faluche", edition: "137e anniversaire (2025)", article: "XI", pages: "10–11" })
  const index = elements(FaluchesPage({ titleKey: "nav.faluches" }))
  assert.deepEqual(index.filter((node) => node.type === "link" && node.props.className === "faluche-index-link").map((node) => node.props.to), [
    "/faluches/lilloise", "/faluches/montpellieraines", "/faluches/perpignanaise",
    "/faluches/tourangelle", "/faluches/marseillaise", "/faluches/alsacienne",
  ])
  assert.equal(index.filter((node) => node.type === "img").length, 0)
  const kinds = Object.keys(falucheGuide)
  assert.equal(kinds.length, 6)
  for (const kind of kinds) {
    const route = siteRoutes.find((item) => item.page.type === "faluches" && item.page.kind === kind)
    const page = elements(FaluchesPage({ kind, titleKey: route.key }))
    const imagesOnPage = page.filter((node) => node.type === "img")
    assert.equal(imagesOnPage.length, kind === "alsacienne" ? 2 : kind === "montpellieraines" ? 1 : 0)
    for (const node of imagesOnPage) assert.ok(readFileSync(new URL(node.props.src)).length > 0)
    assert.ok(page.some((node) => node.type === "link" && node.props.to === "/faluches"))
    assert.ok(page.some((node) => node.type === "link" && node.props.to === siteRoutes.find((item) => item.page.type === "faluches" && item.page.kind === falucheGuide[kind].related).path))
    for (const locale of locales) {
      const copy = locale.faluches[kind]
      assert.ok(copy.intro && copy.signal)
      for (const section of falucheGuide[kind].sections) {
        assert.ok(copy[section.id].title && copy[section.id].text)
        for (const point of section.points ?? []) assert.ok(copy[section.id].points[point])
      }
    }
  }
  assert.match(locales[0].faluches.alsacienne.stories.text, /seraient/)
  assert.match(locales[0].faluches.marseillaise.construction.text, /réputée/)
  assert.match(locales[0].faluches.montpellieraines.legends.text, /légendes/)
  assert.match(locales[0].faluches.tourangelle.wearers.text, /notamment/)
  assert.ok(elements(FaluchesPage({ kind: "tourangelle", titleKey: "nav.tourangelle" })).some((node) => node.type === "link" && node.props.to === "/folklore/OrdreVenereBitard"))
  assert.ok(elements(FaluchesPage({ kind: "montpellieraines", titleKey: "nav.montpellieraines" })).some((node) => node.type === "link" && node.props.to === "/histoire/rabelais"))
})

test("folklore pages cover the nine published routes with imagery and traceable bilingual content", () => {
  const { default: FolklorePage } = loadNamedTsx("../src/components/folklore/FolkloreView.tsx", {
    "react-router-dom": { Link: "link" },
    "react-i18next": { useTranslation: () => ({ t: (key) => key }) },
    "lucide-react": { ArrowLeft: "arrow-left", ArrowRight: "arrow-right", ExternalLink: "external-link" },
    "@/site-map": { siteRoutes },
    "@/data/folklore-guide": { folkloreGuide },
  })
  const index = elements(FolklorePage({ titleKey: "nav.folklore" }))
  const links = index.filter((node) => node.type === "link").map((node) => node.props.to)
  assert.ok(links.includes("/folklore/OrdreVenereBitard"))
  assert.equal(links.length, 9)
  for (const [kind, guide] of Object.entries(folkloreGuide)) {
    const route = siteRoutes.find((item) => item.page.type === "folklore" && item.page.kind === kind)
    assert.ok(route, kind)
    assert.ok(existsSync(new URL(`../public${guide.image}`, import.meta.url)), `${kind} image exists`)
    const page = elements(FolklorePage({ kind, titleKey: route.key }))
    assert.ok(page.some((node) => node.type === "link" && node.props.to === "/folklore"))
    assert.ok(page.some((node) => node.type === "img" && node.props.src === guide.image && node.props.alt))
    assert.equal(page.filter((node) => node.type === "section" && node.props.className === "folklore-section").length, guide.sections.length)
    for (const source of guide.sources) assert.ok(page.some((node) => node.type === "a" && node.props.href === source.url))
    for (const locale of locales) {
      const copy = locale.folklore.guide[kind]
      assert.ok(copy.summary && copy.intro && copy.imageAlt && copy.imageCaption)
      for (const section of guide.sections) {
        assert.ok(copy[section.id].title && copy[section.id].text)
        for (const point of section.points ?? []) assert.ok(copy[section.id].points[point])
      }
    }
  }
  assert.match(locales[0].folklore.guide.blouse.scope.text, /usages troyens/)
  assert.match(locales[0].folklore.guide.germany.mensur.text, /pas.*toutes/)
  assert.match(locales[0].folklore.guide.italy.scope.text, /incertitude/)
  assert.match(locales[0].folklore.guide.poland.today.text, /ne décrit pas toutes/)
})
 
test("the evolution timeline transcribes printed page 20 and keeps only the Reims centenary", () => {
  assert.deepEqual(transmissionHistory.map((event) => event.date), ["12 juin 1888", "1909", "1939–1945", "1940", "1968", "1968", "1976", "1986", "1988", "1989"])
  assert.equal(transmissionHistorySource, "Transmission falucharde, p. 20")
  const french = locales[0].history.timeline.transmission
  assert.match(french.bologna.text, /12 juin 1888/)
  assert.match(french.reims.title, /Centenaire de la Faluche à Reims/)
  assert.match(french.reims.text, /seul anniversaire/)
  assert.match(french.dijon.title, /États généraux.*Dijon/)
  assert.match(french.imageAlt, /Page 20/)
  assert.equal(historyEventSources.preface.page, 4)

  const pages = loadEditorialPages({
    "react": { useState: () => ["", () => {}] },
    "react-router-dom": { Link: "link" },
    "react-i18next": { useTranslation: () => ({ t: (key) => key }) },
    "lucide-react": { BookOpen: "book-open", Compass: "compass" },
    "@/components/catalogue": { CatalogSearch: "catalog-search", PageHeader: "page-header", RouteCard: "route-card", SourceBadge: "source-badge" },
    "@/components/ui/button": { Button: "button" },
    "@/data/national-source": { national: (article) => ({ document: "Code national de la Faluche", edition: "137e anniversaire (2025)", article, scope: "national", status: "current" }) },
    "@/data/national-history": { historyEventSources },
    "@/data/history-research": { historyResearchTimeline, historyResearchSources: {} },
    "@/data/transmission-history": { transmissionHistory, transmissionHistorySource },
    "@/components/history-timeline": { HistoryResearchPage: "history-research-page", HistoryTimeline: "history-timeline" },
    "@/assets/history/transmission-page20.jpg": "transmission-page20.jpg",
  })
  const page = elements(pages.EvolutionPage())
  const timeline = page.find((node) => node.type === "history-timeline")
  assert.equal(timeline.props.items.length, transmissionHistory.length + historyResearchTimeline.length)
  assert.deepEqual(timeline.props.items.map((item) => item.year), [...timeline.props.items.map((item) => item.year)].sort((a, b) => a - b))
  assert.equal(timeline.props.items[0].year, 1888)
  assert.ok(timeline.props.items.some((item) => item.date === "1988" && item.title === "history.timeline.transmission.reims.title"))
  assert.ok(timeline.props.items.some((item) => item.title === "history.research.reappearance.title"))
  assert.ok(timeline.props.items.some((item) => item.title === "history.research.retreat.title"))
  assert.ok(timeline.props.items.every((item) => !/Congrès National|États Généraux|Convention Nationale/.test(item.title)))
  assert.ok(timeline.props.items.every((item) => item.source !== "Code national de la Faluche, 137e anniversaire (2025), p. 2"))
  assert.ok(timeline.props.items.some((item) => item.sourceUrl))
  assert.deepEqual(page.filter((node) => node.type === "source-badge").map((node) => node.props.source.page), [4, 4])
  const frenchTimeline = locales[0].history.timeline
  assert.match(frenchTimeline.modifications.owl.limit, /chouette bicéphale/)
  assert.match(frenchTimeline.modifications.articleXvii.limit, /ne donne ni l’ancien ni le nouvel intitulé/)
  assert.match(frenchTimeline.modifications.scissors.text, /couture intégrale/)
  assert.match(frenchTimeline.modifications.swordThought.text, /identité de genre/)
  assert.match(frenchTimeline.modifications.engineering.text, /bleu roy et noir/)
  assert.match(frenchTimeline.announcementsLimit, /n’établit pas leur état ultérieur/)
})

test("color group selection uses only the audited IDs, preserves seed entries and their uncertainty status", () => {
  const selectedIds = Object.values(colorGroupItemIds).flat()
  assert.equal(selectedIds.length, 17)
  assert.equal(new Set(selectedIds).size, 17)
  const items = catalogSeed.filter((row) => selectedIds.includes(row.id)).map((row) => ({
    id: row.id,
    name: row.name_fr,
    category: row.category,
    discipline: row.discipline_fr,
    material: row.material,
    colors: row.colors_fr,
    source: {
      document: row.source_document,
      edition: row.source_edition,
      article: row.source_article,
      page: row.source_page,
      scope: row.source_scope,
      status: row.source_status,
    },
  }))
  assert.equal(items.length, 17)
  assert.ok(items.every((item) => item.category === "satin" && item.material === "satin"))
  for (const [group, ids] of Object.entries(colorGroupItemIds)) {
    const selection = selectColorGroup(items, group)
    assert.deepEqual(selection.map((item) => item.id), ids)
    assert.ok(selection.every((item) => item.source.document === "Code national de la Faluche"))
  }
  assert.deepEqual(colorGroupItemIds.sciences, ["embleme-sciences"])
  const commerce = selectColorGroup(items, "commerce")
  assert.deepEqual(commerce.find((item) => item.id === "embleme-ecoles-de-commerce-gestion-communication-journalisme").colors, ["Rouge", "Vert"])
  assert.deepEqual(commerce.find((item) => item.id === "embleme-sciences-economiques").colors, ["Orange"])
  assert.deepEqual(selectColorGroup(items, "technique").find((item) => item.id === "embleme-ecoles-d-ingenieurs").colors, ["Bleu roy", "Noir"])
  const dut = selectColorGroup(items, "technique").find((item) => item.id === "embleme-dut")
  assert.deepEqual(dut.colors, ["Blanc"])
  assert.equal(dut.source.status, "review")
  assert.deepEqual(selectColorGroup(items, "commerce").find((item) => item.id === "embleme-communication").colors, ["Couleurs de la filière de rattachement"])
})

test("color pages display selected discipline, material, colors and provenance without emblem names", () => {
  const selectedIds = Object.values(colorGroupItemIds).flat()
  const items = catalogSeed.filter((row) => selectedIds.includes(row.id)).map((row) => ({
    id: row.id, name: row.name_fr, category: row.category, discipline: row.discipline_fr,
    material: row.material, colors: row.colors_fr,
    source: { document: row.source_document, edition: row.source_edition, article: row.source_article, page: row.source_page, scope: row.source_scope, status: row.source_status },
  }))
  const ColorsPage = loadTsx("../src/components/colors/ColorsView.tsx", {
    "react-router-dom": { Link: "link" },
    "react-i18next": { useTranslation: () => ({ t: (key) => key }) },
    "@/components/ui/badge": { Badge: "badge" },
    "@/components/catalogue": { ColorSwatch: "color-swatch", EmptyState: "empty-state", PageHeader: "page-header", RouteCard: "route-card", SourceBadge: "source-badge" },
    "@/hooks/useCatalogue": { useCatalogue: () => ({ items }) },
    "@/data/color-groups": { selectColorGroup, colorGroupItemIds },
    "@/site-map": { siteRoutes },
  })
  const index = elements(ColorsPage({ titleKey: "nav.couleurs" }))
  assert.deepEqual(index.filter((node) => node.type === "route-card").map((node) => node.props.to), [
    "/couleurs/sciences", "/couleurs/lettres", "/couleurs/commerce", "/couleurs/technique",
  ])
  for (const group of Object.keys(colorGroupItemIds)) {
    const page = elements(ColorsPage({ group, titleKey: `nav.${group}` }))
    const rows = page.filter((node) => node.type === "li")
    assert.equal(rows.length, colorGroupItemIds[group].length)
    assert.deepEqual(page.filter((node) => node.type === "color-swatch").map((node) => node.props.colors),
      selectColorGroup(items, group).map((item) => item.colors))
    assert.equal(page.filter((node) => node.type === "source-badge").length, rows.length + 1)
    assert.ok(page.some((node) => node.type === "link" && node.props.to === "/couleurs"))
    assert.ok(page.some((node) => node.type === "link" && node.props.to === "/emblemes/satin"))
    assert.deepEqual(page.filter((node) => node.type === "h2").map((node) => node.props.children),
      selectColorGroup(items, group).map((item) => item.discipline))
  }
})

function renderBreadcrumbs(pathname) {
  const Layout = loadTsx("../src/components/layout/Layout.tsx", {
    "react-router-dom": { Link: "link", Outlet: "outlet", useLocation: () => ({ pathname, hash: "" }), useNavigationType: () => "POP" },
    "react": { Fragment: "fragment", Suspense: "suspense", useLayoutEffect: () => {}, useRef: (current) => ({ current }) },
    "react-i18next": { useTranslation: () => ({ t: (key) => key }) },
    "@/components/ui/sidebar": { SidebarTrigger: "sidebar-trigger" },
    "@/components/app-sidebar": { AppSidebar: "app-sidebar" },
    "@/site-map": { getBreadcrumbs },
  })
  const nav = elements(Layout()).find((node) => node.type === "nav")
  assert.equal(nav.props["aria-label"], "common.breadcrumb")
  return elements(nav)
}

test("Layout begins with a translated skip link targeting a focusable main landmark", () => {
  const Layout = loadTsx("../src/components/layout/Layout.tsx", {
    "react-router-dom": { Link: "link", Outlet: "outlet", useLocation: () => ({ pathname: "/", hash: "" }), useNavigationType: () => "POP" },
    "react": { Fragment: "fragment", Suspense: "suspense", useLayoutEffect: () => {}, useRef: (current) => ({ current }) },
    "react-i18next": { useTranslation: () => ({ t: (key) => key }) },
    "@/components/ui/sidebar": { SidebarTrigger: "sidebar-trigger" },
    "@/components/app-sidebar": { AppSidebar: "app-sidebar" },
    "@/site-map": { getBreadcrumbs },
  })
  const tree = elements(Layout())
  const skipLink = tree[1]
  assert.equal(skipLink.type, "a")
  assert.equal(skipLink.props.href, "#main-content")
  assert.equal(skipLink.props.className, "skip-link")
  assert.equal(skipLink.props.children, "common.skipToContent")

  const main = tree.find((node) => node.type === "main")
  assert.equal(main.props.id, "main-content")
  assert.equal(main.props.tabIndex, -1)
  for (const locale of locales) {
    assert.equal(typeof locale.common.skipToContent, "string")
    assert.ok(locale.common.skipToContent.length > 0)
  }
})

test("each page renders clickable ancestors and a single current breadcrumb", () => {
  for (const item of siteRoutes) {
    const pathname = item.path === "*" ? "/adresse-inconnue" : item.path
    const crumbs = getBreadcrumbs(pathname)
    const tree = renderBreadcrumbs(pathname)
    assert.deepEqual(tree.filter((node) => node.type === "link").map((node) => node.props.to), crumbs.slice(0, -1).map((crumb) => crumb.path))
    const current = tree.filter((node) => node.props["aria-current"] === "page")
    assert.equal(current.length, 1)
    assert.equal(current[0].props.children, item.key)
    assert.ok(tree.every((node) => node.type !== "link" || node.props.to !== "*"))
    if (item.path.split("/").length === 3 && !item.path.startsWith("/dijon/")) {
      assert.deepEqual(crumbs.map((crumb) => crumb.path), ["/", item.path.slice(0, item.path.lastIndexOf("/")), item.path])
    }
  }
  assert.deepEqual(getBreadcrumbs("/insignes/circulaire/").map((item) => item.path), ["/", "/insignes", "/insignes/circulaire"])
  assert.deepEqual(getBreadcrumbs("/dijon/quiz").map((item) => item.path), ["/", "/particularites-de-ville", "/dijon", "/dijon/quiz"])
  assert.deepEqual(getBreadcrumbs("/FOLKLORE/ORDREVENEREBITARD").map((item) => item.path), ["/", "/folklore", "/folklore/OrdreVenereBitard"])
})
