import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { ArrowRight } from "lucide-react"
import { CatalogSearch, EmptyState, PageHeader, SourceBadge } from "@/components/catalogue"
import { useCatalogue } from "@/hooks/useCatalogue"
import { groupDijonParticularities, type DijonParticularity } from "@/data/dijon-particularities"

function searchText(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim()
}

export default function DijonPage() {
  const { t, i18n } = useTranslation()
  const [search, setSearch] = useState("")
  const { items } = useCatalogue({ kind: "dijon" })
  const particularities = useMemo(() => groupDijonParticularities(items), [items])
  const allGroupNames = [...new Set(particularities.map((item) => item.group))]
  const inactiveGroups = new Set(allGroupNames.filter((group) => particularities.filter((item) => item.group === group).every((item) => item.rules.every((rule) => rule.source.status === "inactive"))))
  const groups = useMemo(() => {
    const grouped = new Map<string, DijonParticularity[]>()
    const needle = searchText(search)
    for (const item of particularities) {
      if (!searchText(`${item.group} ${item.text}`).includes(needle)) continue
      grouped.set(item.group, [...(grouped.get(item.group) ?? []), item])
    }
    return [...grouped]
  }, [particularities, search])
  const resultCount = groups.reduce((count, [, rules]) => count + rules.length, 0)
  const groupAnchor = (group: string) => `dijon-groupe-${allGroupNames.indexOf(group) + 1}`

  return <div className="page-container dijon-page">
    <PageHeader eyebrow={t("common.localCode")} title={t("nav.dijonParticularities")} intro={t("dijon.intro")} />
    <p className="source-warning">{t("dijon.warning")}</p>
    {i18n.language.startsWith("en") && <p className="small-note">{t("dijon.translationNote")}</p>}
    <div className="dijon-tools"><CatalogSearch value={search} onChange={setSearch} placeholder={t("dijon.searchPlaceholder")} /><Link to="/dijon/quiz">{t("dijon.tryQuiz")} <ArrowRight aria-hidden="true" size={17} /></Link></div>
    <p className="dijon-results" role="status">{t("dijon.resultCount", { count: resultCount })}</p>
    {groups.length > 0 && <nav className="dijon-index" aria-label={t("dijon.groupIndex")}>
      {groups.map(([group, rules]) => <a key={group} href={`#${groupAnchor(group)}`}><span>{group}</span><small>{rules.length}</small></a>)}
    </nav>}
    <EmptyState empty={!groups.length} />
    {groups.map(([group, rules]) => <section className="dijon-section" id={groupAnchor(group)} key={group}>
      <header><div className="dijon-section-heading"><h2>{group}</h2>{inactiveGroups.has(group) && <span className="dijon-group-flag">{t("status.inactive")}</span>}</div><p>{t("dijon.rulesInGroup", { count: rules.length })}</p></header>
      <ol className="dijon-rule-list">{rules.map((particularity) => <li key={particularity.id}>
        <span className="dijon-rule-number" aria-hidden="true">{particularity.number === null ? "" : String(particularity.number).padStart(2, "0")}</span>
        <div><p>{particularity.rules[0].text}</p>{particularity.source.status !== "local" && !(particularity.source.status === "inactive" && inactiveGroups.has(group)) && <span className="dijon-rule-status">{particularity.source.status === "official" ? t("dijon.officialLocal") : t(`status.${particularity.source.status}`)}</span>}
          <details className="dijon-rule-source"><summary>{t("dijon.viewSource")}</summary><SourceBadge source={particularity.source} /></details>
          {particularity.rules.length > 1 && <ol className="dijon-subrules">{particularity.rules.slice(1).map((detail) => <li key={detail.id}><span className="dijon-rule-number" aria-hidden="true">{String(detail.number).padStart(2, "0")}</span><div><p>{detail.text}</p><details className="dijon-rule-source"><summary>{t("dijon.viewSource")}</summary><SourceBadge source={detail.source} /></details></div></li>)}</ol>}
        </div>
      </li>)}</ol>
    </section>)}
  </div>
}
