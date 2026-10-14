import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import i18next from "i18next"

const readLocale = (lang) => JSON.parse(readFileSync(new URL(`../src/locales/${lang}.json`, import.meta.url), "utf8"))
// Source-only French copy remains untranslated until the explicitly deferred F07 pass.
const deferredEnglishKeys = new Set([
  "history.overviewIntro", "history.overviewHeading", "history.overviewIdentity", "history.pagesHeading",
  "history.originsCard", "history.originsIntro", "history.bolognaDate", "history.bolognaHeading",
  "history.bolognaText", "history.officializationDate", "history.officializationHeading",
  "history.officializationText", "history.scopeNote", "history.traditionsCard", "history.traditionsIntro",
  "history.bolognaPage.title", "history.bolognaPage.summary", "history.bolognaPage.intro",
  "history.revivalPage.title", "history.revivalPage.summary", "history.revivalPage.intro", "history.imageCredit",
  ...["bologna", "montpellier", "micareme", "alsace", "retreat", "reunification", "reappearance", "daniel"].flatMap((item) => [
    `history.research.${item}.date`, `history.research.${item}.title`, `history.research.${item}.text`,
  ]),
  "history.research.micareme.imageAlt", "history.research.micareme.imageCaption",
  "history.wearingHeading", "history.wearingText", "history.affiliationHeading", "history.affiliationText",
  "potager.indexIntro", "potager.historyDescription", "potager.badgesDescription",
  "history.evolutionCard", "history.evolutionIntro", "history.timeline.reunificationText", "history.timeline.contextHeading",
  "history.timeline.context", "history.timeline.purpose", "history.timeline.meetingsPage2",
  "history.timeline.transmission.imageAlt", "history.timeline.transmission.imageCaption",
  ...["bologna", "alsace", "war", "demonstration", "may68", "safety", "codes", "nationalCode", "reims", "dijon"].flatMap((item) => [
    `history.timeline.transmission.${item}.title`, `history.timeline.transmission.${item}.text`,
  ]),
  "history.timeline.meetingsPage3", "history.timeline.limit", "history.timeline.titles.reunification",
  "history.timeline.modificationsHeading", "history.timeline.modificationsIntro",
  ...["owl", "articleXvii", "turnip", "edelweiss", "scissors", "swordThought", "grapeLeaf", "engineering"].flatMap((item) => [
    `history.timeline.modifications.${item}.title`, `history.timeline.modifications.${item}.text`, `history.timeline.modifications.${item}.limit`,
  ]),
  "history.timeline.announcementsHeading", "history.timeline.announcementsIntro",
  "history.timeline.announcements.annexes", "history.timeline.announcements.epicene", "history.timeline.announcementsLimit",
  "history.timeline.titles.centenary", "history.timeline.titles.states-general", "history.timeline.titles.convention",
  "history.timeline.titles.congress",
  "colors.indexIntro", "colors.rulesHeading", "colors.mainDiscipline", "colors.secondaryDiscipline",
  "colors.groupsHeading", "colors.editorialGroup", "colors.notExhaustive", "colors.allSatin",
  "colors.backToIndex", "colors.disciplineUnspecified", "colors.dutEmblemNote",
  "colors.groups.sciences.intro", "colors.groups.sciences.description",
  "colors.groups.lettres.intro", "colors.groups.lettres.description",
  "colors.groups.commerce.intro", "colors.groups.commerce.description",
  "colors.groups.technique.intro", "colors.groups.technique.description",
  "stories.transcripts.bacchus.intro", "stories.transcripts.bacchus.nationalHeading", "stories.transcripts.bacchus.nationalMeaning",
  "stories.transcripts.gambrinus.intro", "stories.transcripts.rabelais.intro", "stories.transcripts.rabelais.difference",
  ...["bacchus", "gambrinus", "rabelais"].flatMap((story) => {
    const counts = { bacchus: { transmission: 1, dijon: 1 }, gambrinus: { transmission: 6, dijon: 5 }, rabelais: { transmission: 12, dijon: 5 } }
    return Object.entries(counts[story]).flatMap(([source, count]) => [
      `stories.transcripts.${story}.versions.${source}.title`,
      `stories.transcripts.${story}.versions.${source}.edition`,
      `stories.transcripts.${story}.versions.${source}.source`,
      ...Array.from({ length: story === "rabelais" ? 2 : 1 }, (_, index) => [
        `stories.transcripts.${story}.versions.${source}.imageAlt${index ? index + 1 : ""}`,
        `stories.transcripts.${story}.versions.${source}.imageCaption${index ? index + 1 : ""}`,
      ]).flat(),
      ...Array.from({ length: count }, (_, index) => `stories.transcripts.${story}.versions.${source}.paragraphs.p${String(index + 1).padStart(2, "0")}`),
    ])
  }),
  ...[1986, ...Array.from({ length: 38 }, (_, index) => 1988 + index)].flatMap((year) => [
    `history.timeline.events.${year}.date`, `history.timeline.events.${year}.city`,
  ]),
])

function leafKeys(value, prefix) {
  if (typeof value === "string") return [prefix]
  return Object.entries(value ?? {}).flatMap(([key, child]) => leafKeys(child, prefix + "." + key))
}

function compareLocales(fr, en, path = "") {
  if (en === undefined && fr && typeof fr === "object") en = {}
  assert.equal(typeof en, typeof fr, `Value type differs at ${path}`)
  if (fr && typeof fr === "object") {
    assert.equal(Array.isArray(en), Array.isArray(fr), `Structure differs at ${path}`)
    const frenchKeys = Object.keys(fr)
    const englishKeys = Object.keys(en)
    assert.deepEqual(englishKeys.filter((key) => !frenchKeys.includes(key)).sort(), [], `English-only keys at ${path || "root"}`)
    for (const key of frenchKeys) {
      const childPath = path ? `${path}.${key}` : key
      if (!englishKeys.includes(key)) {
        if (fr[key] && typeof fr[key] === "object") {
          compareLocales(fr[key], undefined, childPath)
        } else {
          assert.ok(deferredEnglishKeys.has(childPath), `Unexpected untranslated key ${childPath}`)
          assert.equal(typeof fr[key], "string", `Deferred translation must be a string at ${childPath}`)
          assert.ok(fr[key].trim(), `Empty French source at ${childPath}`)
        }
        continue
      }
      compareLocales(fr[key], en[key], childPath)
    }
  } else if (typeof fr === "string") {
    const variables = (value) => [...value.matchAll(/{{\s*([^}]+?)\s*}}/g)].map((match) => match[1]).sort()
    assert.deepEqual(variables(en), variables(fr), `Interpolation variables differ at ${path}`)
    assert.ok(fr.trim() && en.trim(), `Empty translation at ${path}`)
  }
}

test("French and English keep all nested keys, types and interpolation variables", () => {
  const fr = readLocale("fr")
  const en = readLocale("en")
  compareLocales(fr, en)
  assert.deepEqual([...deferredEnglishKeys].filter((key) => key.split(".").reduce((value, part) => value?.[part], en) !== undefined), [])
  const frenchKeys = ["history", "potager", "faluches", "colors", "folklore", "stories"].flatMap((namespace) => leafKeys(fr[namespace], namespace)).filter((key) => key.split(".").reduce((value, part) => value?.[part], en) === undefined).sort()
  assert.deepEqual(frenchKeys, [...deferredEnglishKeys].sort())
})

test("Dijon’s translation caveat is available in both languages", () => {
  assert.ok(readLocale("fr").dijon.translationNote)
  assert.ok(readLocale("en").dijon.translationNote)
})

test("English temporarily falls back to the French source for deferred page copy", async () => {
  const fr = readLocale("fr")
  const en = readLocale("en")
  const instance = i18next.createInstance()
  await instance.init({
    lng: "en",
    fallbackLng: "fr",
    resources: { en: { translation: en }, fr: { translation: fr } },
  })
  assert.equal(instance.t("history.overviewIntro"), fr.history.overviewIntro)
  assert.equal(instance.t("faluches.alsacienne.stories.text"), en.faluches.alsacienne.stories.text)
  assert.equal(instance.t("history.timeline.events.2020.date"), fr.history.timeline.events["2020"].date)
  assert.equal(instance.t("colors.groups.technique.intro"), fr.colors.groups.technique.intro)
  assert.equal(instance.t("folklore.guide.bitard.week.title"), en.folklore.guide.bitard.week.title)
  assert.equal(instance.t("stories.transcripts.rabelais.versions.transmission.paragraphs.p01"), fr.stories.transcripts.rabelais.versions.transmission.paragraphs.p01)
})
