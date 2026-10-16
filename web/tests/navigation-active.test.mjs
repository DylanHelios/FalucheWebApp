import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import ts from "typescript"
import { chapterNavItems, getBreadcrumbs, navItems, normalizePathname } from "../src/site-map.ts"

const require = createRequire(import.meta.url)
const jsx = require("react/jsx-runtime")

// Execute the component with controlled route/state hooks. JSX and the Button
// component are real; only providers outside this navigation unit are stubbed.
function loadTsx(path, dependencies) {
  const module = { exports: {} }
  const source = readFileSync(new URL(path, import.meta.url), "utf8")
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 } }).outputText
  const resolve = (name) => dependencies[name] ?? require(name)
  new Function("require", "module", "exports", compiled)(resolve, module, module.exports)
  return module.exports
}
const { Button } = loadTsx("../src/components/ui/button.tsx", {
  "@/lib/utils": { cn: (...values) => values.filter(Boolean).join(" ") },
})

function harness(initialPath) {
  let pathname = initialPath
  let groups = {}
  let mobileOpen = true
  const wrappers = Object.fromEntries(["Sidebar", "SidebarContent", "SidebarFooter", "SidebarGroup", "SidebarHeader", "SidebarMenu", "SidebarMenuButton", "SidebarMenuItem", "SidebarMenuSub", "SidebarMenuSubButton", "SidebarMenuSubItem"].map((name) => [name, name]))
  const { AppSidebar } = loadTsx("../src/components/app-sidebar.tsx", {
    react: { useState: () => [groups, (update) => { groups = update(groups) }] },
    "react-router-dom": { Link: "link", useLocation: () => ({ pathname }) },
    "react-i18next": { useTranslation: () => ({ t: (key) => key }) },
    "@/components/ui/sidebar": { ...wrappers, useSidebar: () => ({ setOpenMobile: (value) => { mobileOpen = value } }) },
    "@/components/ui/button": { Button },
    "@/components/language-switcher": { LanguageSwitcher: "language" },
    "@/components/mode-toggle": { ModeToggle: "theme" },
    "@/site-map": { chapterNavItems, navItems, normalizePathname },
    "react/jsx-runtime": jsx,
  })
  const elements = (root) => {
    if (!root || typeof root !== "object") return []
    const children = Array.isArray(root.props?.children) ? root.props.children.flat(Infinity) : [root.props?.children]
    return [root, ...children.flatMap(elements)]
  }
  return {
    render: () => elements(AppSidebar()),
    navigate: (path) => { pathname = path },
    mobileOpen: () => mobileOpen,
  }
}
const find = (tree, predicate) => {
  const element = tree.find(predicate)
  assert.ok(element, "Expected navigation element exists")
  return element
}
const link = (tree, path) => find(tree, (node) => node.type === "link" && node.props.to === path)
const parentButton = (tree, path) => find(tree, (node) => node.type === "SidebarMenuButton" && node.props.children.props.to === path)
const expand = (tree, id) => find(tree, (node) => node.type === Button && node.props["aria-controls"] === id)
const group = (tree, id) => find(tree, (node) => node.type === "SidebarMenuSub" && node.props.id === id)

test("normalization preserves the root and its breadcrumb", () => {
  assert.equal(normalizePathname("/"), "/")
  assert.deepEqual(getBreadcrumbs("/").map((item) => item.path), ["/"])
})

test("history menu follows chapters, traditions and figures in order", () => {
  const history = navItems.find((item) => item.path === "/histoire")
  assert.deepEqual(history.children.map((item) => item.path), [
    "/histoire/origines", "/histoire/bologne-1888", "/histoire/evolution", "/histoire/recul-et-renouveau",
    "/histoire/traditions", "/histoire/bacchus", "/histoire/gambrinus", "/histoire/rabelais",
  ])
  const tree = harness("/histoire/rabelais").render()
  assert.deepEqual(tree.filter((node) => node.type === "li" && node.props.className === "sidebar-subsection").map((node) => node.props.children.props.children), [
    "history.sections.milestones", "history.sections.traditions", "history.sections.figures", "sidebar.more",
  ])
  assert.equal(group(tree, "nav-group-histoire").props.hidden, false)
  assert.equal(link(tree, "/histoire/rabelais").props["aria-current"], "page")
  assert.deepEqual(getBreadcrumbs("/histoire/rabelais").map((item) => item.path), ["/", "/histoire", "/histoire/rabelais"])
})

test("city particularities menu exposes Dijon and its two pages at the third level", () => {
  const cities = navItems.find((item) => item.path === "/particularites-de-ville")
  assert.deepEqual(cities.children.map((item) => item.path), ["/dijon"])
  assert.deepEqual(cities.children[0].children.map((item) => item.path), ["/dijon/particularites", "/dijon/quiz"])
  const tree = harness("/dijon/quiz").render()
  assert.equal(group(tree, "nav-group-particularites-de-ville").props.hidden, false)
  assert.equal(group(tree, "nav-group-dijon").props.hidden, false)
  assert.equal(link(tree, "/dijon/quiz").props["aria-current"], "page")
  assert.deepEqual(getBreadcrumbs("/dijon/quiz").map((item) => item.path), ["/", "/particularites-de-ville", "/dijon", "/dijon/quiz"])
})

for (const pathname of ["/insignes-extra", "/insignes/circulaire/extra"]) {
  test(`unknown route ${pathname} activates no navigation link or group`, () => {
    const tree = harness(pathname).render()
    for (const node of tree) {
      if (node.type === "link") assert.equal(node.props["aria-current"], undefined)
      if (node.type === "SidebarMenuButton" || node.type === "SidebarMenuSubButton") assert.equal(node.props.isActive, false)
      if (node.type === "SidebarMenuSub") assert.equal(node.props.hidden, true)
      if (node.type === Button && node.props["aria-controls"]) assert.equal(node.props["aria-expanded"], false)
    }
    assert.deepEqual(getBreadcrumbs(pathname).map((item) => item.path), ["/", "*"])
  })
}

for (const pathname of ["/insignes/circulaire/", "/INSIGNES/CIRCULAIRE"]) {
  test(`child navigation recognizes the route variant ${pathname}`, () => {
    const app = harness(pathname)
    let tree = app.render()
    assert.equal(link(tree, "/insignes/circulaire").props["aria-current"], "page")
    const childButton = find(tree, (node) => node.type === "SidebarMenuSubButton" && node.props.children.props.to === "/insignes/circulaire")
    assert.equal(childButton.props.isActive, true)
    assert.equal(expand(tree, "nav-group-insignes").props["aria-expanded"], true)
    assert.equal(group(tree, "nav-group-insignes").props.hidden, false)
    assert.equal(parentButton(tree, "/insignes").props.isActive, false)
    assert.equal(link(tree, "/insignes").props["aria-current"], undefined)
    assert.deepEqual(getBreadcrumbs(pathname).map((item) => item.path), ["/", "/insignes", "/insignes/circulaire"])

    expand(tree, "nav-group-insignes").props.onClick()
    tree = app.render()
    assert.equal(group(tree, "nav-group-insignes").props.hidden, true)
    assert.equal(parentButton(tree, "/insignes").props.isActive, true)
    assert.equal(link(tree, "/insignes").props["aria-current"], "location")
  })
}

for (const pathname of ["/insignes/", "/INSIGNES"]) {
  test(`parent navigation recognizes the route variant ${pathname}`, () => {
    const app = harness(pathname)
    let tree = app.render()
    assert.equal(parentButton(tree, "/insignes").props.isActive, true)
    assert.equal(link(tree, "/insignes").props["aria-current"], "page")
    assert.deepEqual(getBreadcrumbs(pathname).map((item) => item.path), ["/", "/insignes"])
    expand(tree, "nav-group-insignes").props.onClick()
    tree = app.render()
    assert.equal(parentButton(tree, "/insignes").props.isActive, true)
    assert.equal(link(tree, "/insignes").props["aria-current"], "page")
  })
}

test("manual collapse keeps the current child's group visibly active and can reopen", () => {
  const app = harness("/insignes/circulaire")
  let tree = app.render()
  assert.equal(expand(tree, "nav-group-insignes").props["aria-expanded"], true)
  assert.equal(link(tree, "/insignes/circulaire").props["aria-current"], "page")
  assert.equal(group(tree, "nav-group-insignes").props.hidden, false)
  expand(tree, "nav-group-insignes").props.onClick()
  tree = app.render()
  assert.equal(expand(tree, "nav-group-insignes").props["aria-expanded"], false)
  assert.equal(group(tree, "nav-group-insignes").props.hidden, true)
  assert.equal(group(tree, "nav-group-insignes").props.className, "hidden")
  assert.equal(parentButton(tree, "/insignes").props.isActive, true)
  assert.equal(link(tree, "/insignes").props["aria-current"], "location")
  assert.equal(parentButton(tree, "/quiz").props.isActive, false)
  expand(tree, "nav-group-insignes").props.onClick()
  tree = app.render()
  assert.equal(group(tree, "nav-group-insignes").props.hidden, false)
  assert.equal(link(tree, "/insignes").props["aria-current"], undefined)
})

test("collapse preference survives sibling navigation and removes stale active groups", () => {
  const app = harness("/insignes/circulaire")
  expand(app.render(), "nav-group-insignes").props.onClick()
  app.navigate("/insignes/region")
  let tree = app.render()
  assert.equal(group(tree, "nav-group-insignes").props.hidden, true)
  assert.equal(parentButton(tree, "/insignes").props.isActive, true)
  app.navigate("/quiz/emblemes")
  tree = app.render()
  assert.equal(parentButton(tree, "/insignes").props.isActive, false)
  assert.equal(link(tree, "/insignes").props["aria-current"], undefined)
  assert.equal(group(tree, "nav-group-quiz").props.hidden, false)
  assert.equal(link(tree, "/quiz/emblemes").props["aria-current"], "page")
})

test("group controls render as keyboard accessible native buttons with linked ARIA state", () => {
  const app = harness("/emblemes/satin")
  const tree = app.render()
  for (const item of navItems.filter((item) => item.children)) {
    const id = `nav-group-${item.path.slice(1).replaceAll("/", "-")}`
    const control = expand(tree, id)
    const native = Button(control.props)
    assert.equal(native.type, "button")
    assert.equal(native.props.type, "button")
    assert.equal(native.props.disabled, undefined)
    assert.equal(native.props.tabIndex, undefined)
    assert.ok(native.props["aria-label"])
    assert.equal(native.props["aria-controls"], group(tree, id).props.id)
    assert.equal(native.props["aria-expanded"], !group(tree, id).props.hidden)
    assert.equal(typeof native.props.onClick, "function")
  }
  link(tree, "/emblemes/satin").props.onClick()
  assert.equal(app.mobileOpen(), false)
})

test("every navigation link closes the mobile drawer", () => {
  const links = harness("/").render()
    .filter((node) => node.type === "link" && typeof node.props.onClick === "function")
    .map((node) => node.props.to)

  assert.ok(links.includes("/"), "the brand link is included")
  assert.ok(navItems.some((item) => item.children && links.includes(item.path)), "parent links are included")
  assert.ok(navItems.some((item) => item.children?.some((child) => links.includes(child.path))), "child links are included")

  for (const path of links) {
    const app = harness("/")
    const target = link(app.render(), path)
    target.props.onClick()
    assert.equal(app.mobileOpen(), false, `navigation to ${path} closes the mobile drawer`)
  }
})

test("a directly active parent remains the current page when its submenu toggles", () => {
  const app = harness("/emblemes")
  let tree = app.render()
  assert.equal(parentButton(tree, "/emblemes").props.isActive, true)
  assert.equal(link(tree, "/emblemes").props["aria-current"], "page")
  expand(tree, "nav-group-emblemes").props.onClick()
  tree = app.render()
  assert.equal(parentButton(tree, "/emblemes").props.isActive, true)
  assert.equal(link(tree, "/emblemes").props["aria-current"], "page")
})
