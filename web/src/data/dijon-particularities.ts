import type { DijonRule, SourceRef } from "@/types/Catalogue"

export type DijonParticularity = {
  id: string
  group: string
  number: number | null
  text: string
  source: SourceRef
  rules: readonly DijonRule[]
}

/** The IUT introduction and seven discipline variants are one local particularity. */
export function groupDijonParticularities(rules: readonly DijonRule[]): DijonParticularity[] {
  const iutGroup = rules.find((rule) => rule.id === "dijon-iut-extra")?.group
  const iutRules = iutGroup ? rules.filter((rule) => rule.group === iutGroup) : []
  const particularities: DijonParticularity[] = []
  let iutAdded = false
  for (const rule of rules) {
    if (iutRules.some((item) => item.id === rule.id)) {
      if (iutAdded) continue
      iutAdded = true
      particularities.push({ id: "dijon-iut", group: rule.group, number: null, text: iutRules.map((item) => item.text).join("\n"), source: rule.source, rules: iutRules })
      continue
    }
    particularities.push({ id: rule.id, group: rule.group, number: rule.number, text: rule.text, source: rule.source, rules: [rule] })
  }
  return particularities
}
