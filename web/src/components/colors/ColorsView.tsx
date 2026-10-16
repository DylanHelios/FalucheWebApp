import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Badge } from "@/components/ui/badge"
import { ColorSwatch, EmptyState, PageHeader, RouteCard, SourceBadge } from "@/components/catalogue"
import { useCatalogue } from "@/hooks/useCatalogue"
import { selectColorGroup, type ColorGroup } from "@/data/color-groups"
import { siteRoutes } from "@/site-map"

export default function ColorsPage({ group, titleKey }: { group?: ColorGroup; titleKey: string }) {
  const { t } = useTranslation()
  const { items } = useCatalogue({ kind: "emblemes" })
  const groupRoutes = siteRoutes.flatMap((route) => route.page.type === "colors" && route.page.group
    ? [{ route, group: route.page.group }]
    : [])

  if (!group) return <div className="page-container">
    <PageHeader eyebrow={t("common.nationalCode")} title={t(titleKey)} intro={t("colors.indexIntro")} />
    <section className="reading-panel">
      <h2>{t("colors.rulesHeading")}</h2>
      <p>{t("colors.mainDiscipline")}</p>
      <p>{t("colors.secondaryDiscipline")}</p>
      <SourceBadge source={{ document: "Code national de la Faluche", edition: "137e anniversaire (2025)", article: "VI", scope: "national", status: "current" }} />
    </section>
    <section aria-labelledby="color-groups-heading">
      <h2 id="color-groups-heading">{t("colors.groupsHeading")}</h2>
      <div className="route-grid">
        {groupRoutes.map(({ route, group: routeGroup }) => <RouteCard key={route.path} to={route.path} title={t(route.key)} description={t(`colors.groups.${routeGroup}.description`)} />)}
      </div>
    </section>
    <section className="reading-panel">
      <p>{t("colors.notExhaustive")}</p>
      <Link className="text-link" to="/emblemes/satin">{t("colors.allSatin")}</Link>
    </section>
  </div>

  const selected = selectColorGroup(items, group)
  return <div className="page-container">
    <PageHeader eyebrow={t("colors.editorialGroup")} title={t(titleKey)} intro={t(`colors.groups.${group}.intro`)} />
    <p className="small-note">{t("colors.notExhaustive")}</p>
    {selected.length ? <ol className="reading-grid">{selected.map((item) => <li className="reading-panel" key={item.id}>
      <h2>{item.discipline ?? t("colors.disciplineUnspecified")}</h2>
      {item.material && <Badge variant="outline">{t("common.material")}: {t(`materials.${item.material}`)}</Badge>}
      <ColorSwatch colors={item.colors} />
      <SourceBadge source={item.source} />
      {item.id === "embleme-dut" && <p className="small-note">{t("colors.dutEmblemNote")}</p>}
    </li>)}</ol> : <EmptyState empty />}
    <section className="reading-panel">
      <SourceBadge source={{ document: "Code national de la Faluche", edition: "137e anniversaire (2025)", article: "VI", scope: "national", status: "current" }} />
      <Link className="text-link" to="/couleurs">{t("colors.backToIndex")}</Link>
      <Link className="text-link" to="/emblemes/satin">{t("colors.allSatin")}</Link>
    </section>
  </div>
}
