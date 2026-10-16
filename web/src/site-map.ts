import type { CatalogueRequest } from "@/types/Catalogue"
import type { ColorGroup } from "@/data/color-groups"
import type { ActorRole, FalucheKind, FolkloreKind } from "@/types/Guide"
import { localCommunities, type LocalCommunityId } from "./data/local-communities.ts"

export type { ActorRole, FalucheKind, FolkloreKind } from "@/types/Guide"

export type RoutePage =
  | { type: "faluches"; kind?: FalucheKind }
  | { type: "folklore"; kind?: FolkloreKind }
  | { type: "static"; name: "home" | "historyOverview" | "origins" | "evolution" | "traditions" | "bologna" | "revival" | "bacchus" | "gambrinus" | "rabelais" | "actors" | "potagerIndex" | "potagerHistory" | "heraldry" | "ribbons" | "quizLanding" | "notFound" }
  | { type: "actor"; role: ActorRole }
  | ({ type: "catalogue" } & CatalogueRequest)
  | { type: "quiz"; kind: "insignes" | "emblemes" }
  | { type: "localCommunities" }
  | { type: "localCity" | "localRules" | "localQuiz"; cityId: LocalCommunityId }
  | { type: "colors"; group?: ColorGroup }
  | { type: "waiting" }

export type NavItem = { path: string; key: string; page: RoutePage; children?: NavItem[]; sectionKey?: string }
export const actorRoles: ActorRole[] = ["sympathisant", "impetrant", "faluchard", "pm", "gc", "gm", "honoris-causa"]

// Paths, labels, hierarchy and page metadata live together. Navigation consumes
// this tree; each path also has a page module in routing/page-loaders.ts.


export const siteTree: NavItem[] = [
  { path: "/", key: "nav.home", page: { type: "static", name: "home" } },
  { path: "/histoire", key: "nav.history", page: { type: "static", name: "historyOverview" }, children: [
    { path: "/histoire/origines", key: "nav.origins", page: { type: "static", name: "origins" }, sectionKey: "history.sections.milestones" },
    { path: "/histoire/bologne-1888", key: "history.bolognaPage.title", page: { type: "static", name: "bologna" } },
    { path: "/histoire/evolution", key: "nav.evolution", page: { type: "static", name: "evolution" } },
    { path: "/histoire/recul-et-renouveau", key: "history.revivalPage.title", page: { type: "static", name: "revival" } },
    { path: "/histoire/traditions", key: "nav.traditions", page: { type: "static", name: "traditions" }, sectionKey: "history.sections.traditions" },
    { path: "/histoire/bacchus", key: "nav.bacchus", page: { type: "static", name: "bacchus" }, sectionKey: "history.sections.figures" },
    { path: "/histoire/gambrinus", key: "nav.gambrinus", page: { type: "static", name: "gambrinus" } },
    { path: "/histoire/rabelais", key: "nav.rabelais", page: { type: "static", name: "rabelais" } },
  ] },
  { path: "/acteurs", key: "nav.actors", page: { type: "static", name: "actors" }, children: actorRoles.map((role) => ({
    path: `/acteurs/${role}`, key: `actors.roles.${role}.title`, page: { type: "actor", role },
  })) },
  { path: "/insignes", key: "nav.insignes", page: { type: "catalogue", kind: "insignes" }, children: [
    { path: "/insignes/autodecerne", key: "categories.autodecerne", page: { type: "catalogue", kind: "insignes", category: "autodecerne" } },
    { path: "/insignes/circulaire", key: "categories.circulaire", page: { type: "catalogue", kind: "insignes", category: "circulaire" } },
    { path: "/insignes/croix", key: "categories.gm", page: { type: "catalogue", kind: "insignes", category: "gm" } },
    { path: "/insignes/partenaire", key: "categories.partenaire", page: { type: "catalogue", kind: "insignes", category: "partenaire" } },
    { path: "/insignes/region", key: "categories.region", page: { type: "catalogue", kind: "insignes", category: "region" } },
    { path: "/insignes/elu", key: "categories.elu", page: { type: "catalogue", kind: "insignes", category: "elu" } },
    { path: "/insignes/historiques", key: "categories.historique", page: { type: "catalogue", kind: "insignes", category: "historique" } },
  ] },
  { path: "/emblemes", key: "nav.emblemes", page: { type: "catalogue", kind: "emblemes" }, children: [
    { path: "/emblemes/satin", key: "categories.satin", page: { type: "catalogue", kind: "emblemes", category: "satin" } }, { path: "/emblemes/velours", key: "categories.velours", page: { type: "catalogue", kind: "emblemes", category: "velours" } },
    { path: "/emblemes/variable", key: "categories.variable", page: { type: "catalogue", kind: "emblemes", category: "variable" } },
  ] },
  { path: "/quiz", key: "nav.quiz", page: { type: "static", name: "quizLanding" }, children: [
    { path: "/quiz/emblemes", key: "nav.quizEmblemes", page: { type: "quiz", kind: "emblemes" } }, { path: "/quiz/insignes", key: "nav.quizInsignes", page: { type: "quiz", kind: "insignes" } },
  ] },
  { path: "/particularites-de-ville", key: "nav.localParticularities", page: { type: "localCommunities" }, children:
    localCommunities.map((city): NavItem => ({
      path: city.path, key: city.nameKey, page: { type: "localCity", cityId: city.id }, children: [
        { path: `${city.path}/particularites`, key: city.particularitiesKey, page: { type: "localRules", cityId: city.id } },
        { path: `${city.path}/quiz`, key: city.quizKey, page: { type: "localQuiz", cityId: city.id } },
      ],
    })),
  },
  { path: "/couleurs", key: "nav.couleurs", page: { type: "colors" }, children: [
    { path: "/couleurs/sciences", key: "nav.sciences", page: { type: "colors", group: "sciences" } }, { path: "/couleurs/lettres", key: "nav.lettres", page: { type: "colors", group: "lettres" } },
    { path: "/couleurs/commerce", key: "nav.commerce", page: { type: "colors", group: "commerce" } }, { path: "/couleurs/technique", key: "nav.technique", page: { type: "colors", group: "technique" } },
  ] },
  { path: "/potager", key: "nav.potager", page: { type: "static", name: "potagerIndex" }, children: [
    { path: "/potager/history", key: "nav.potagerHistory", page: { type: "static", name: "potagerHistory" } }, { path: "/potager/insignes", key: "nav.potagerInsignes", page: { type: "catalogue", kind: "insignes", category: "potager" } },
  ] },
  { path: "/ordres", key: "nav.ordres", page: { type: "waiting" }, children: [
    { path: "/ordres/tocards", key: "nav.tocards", page: { type: "waiting" } }, { path: "/ordres/geraldines", key: "nav.geraldines", page: { type: "waiting" } },
    { path: "/ordres/lucioles", key: "nav.lucioles", page: { type: "waiting" } },
  ] },
  { path: "/faluches", key: "nav.faluches", page: { type: "faluches" }, children: [
    { path: "/faluches/lilloise", key: "nav.lilloise", page: { type: "faluches", kind: "lilloise" } },
    { path: "/faluches/montpellieraines", key: "nav.montpellieraines", page: { type: "faluches", kind: "montpellieraines" } },
    { path: "/faluches/perpignanaise", key: "nav.perpignanaise", page: { type: "faluches", kind: "perpignanaise" } },
    { path: "/faluches/tourangelle", key: "nav.tourangelle", page: { type: "faluches", kind: "tourangelle" } },
    { path: "/faluches/marseillaise", key: "nav.marseillaise", page: { type: "faluches", kind: "marseillaise" } },
    { path: "/faluches/alsacienne", key: "nav.alsacienne", page: { type: "faluches", kind: "alsacienne" } },
  ] },
  { path: "/rubans", key: "nav.rubans", page: { type: "static", name: "ribbons" } },
  { path: "/heraldique", key: "nav.heraldique", page: { type: "static", name: "heraldry" } },
  { path: "/folklore", key: "nav.folklore", page: { type: "folklore" }, children: [
    { path: "/folklore/OrdreVenereBitard", key: "nav.bitard", page: { type: "folklore", kind: "bitard" } },
    { path: "/folklore/basochards", key: "nav.basochards", page: { type: "folklore", kind: "basochards" } },
    { path: "/folklore/gadzarts", key: "nav.gadzarts", page: { type: "folklore", kind: "gadzarts" } },
    { path: "/folklore/blouse", key: "nav.blouse", page: { type: "folklore", kind: "blouse" } },
    { path: "/folklore/allemand", key: "nav.germany", page: { type: "folklore", kind: "germany" } },
    { path: "/folklore/italie", key: "nav.italy", page: { type: "folklore", kind: "italy" } },
    { path: "/folklore/belgique", key: "nav.belgium", page: { type: "folklore", kind: "belgium" } },
    { path: "/folklore/espagne_portugal", key: "nav.spainPortugal", page: { type: "folklore", kind: "spainPortugal" } },
    { path: "/folklore/pologne", key: "nav.poland", page: { type: "folklore", kind: "poland" } },
  ] },
  { path: "*", key: "common.notFound", page: { type: "static", name: "notFound" } },
]

function flatten(items: NavItem[]): NavItem[] {
  return items.flatMap((item) => [item, ...flatten(item.children ?? [])])
}

// The book contents and the main sidebar chapters share one reading order.
export const chapterPaths = [
  "/histoire", "/faluches", "/rubans", "/heraldique", "/acteurs",
  "/insignes", "/emblemes", "/quiz", "/ordres",
  "/particularites-de-ville", "/folklore",
] as const

const chapterPathSet = new Set<string>(chapterPaths)
export const chapterNavItems: NavItem[] = chapterPaths.map((path) => {
  const item = siteTree.find((candidate) => candidate.path === path)
  if (!item) throw new Error(`Missing book chapter route: ${path}`)
  return item
})
export const navItems = [
  ...chapterNavItems,
  ...siteTree.filter((item) => item.path !== "/" && item.path !== "*" && !chapterPathSet.has(item.path)),
]
export const allNavItems = flatten(navItems)
export const siteRoutes = flatten(siteTree)
export const implementedPaths = new Set(siteRoutes.filter((item) => item.page.type !== "waiting" && item.path !== "*").map((item) => item.path))
export const waitingItems = siteRoutes.filter((item) => item.page.type === "waiting")

export function normalizePathname(pathname: string): string {
  return pathname.replace(/\/+$/, "").toLowerCase() || "/"
}

function findTrail(items: NavItem[], pathname: string): NavItem[] | undefined {
  for (const item of items) {
    if (normalizePathname(item.path) === pathname) return [item]
    const children = findTrail(item.children ?? [], pathname)
    if (children) return [item, ...children]
  }
}

export function getBreadcrumbs(pathname: string): NavItem[] {
  const home = siteTree[0]
  const trail = findTrail(siteTree, normalizePathname(pathname))
  if (trail?.[0] === home) return trail
  return [home, ...(trail ?? [siteTree[siteTree.length - 1]])]
}
