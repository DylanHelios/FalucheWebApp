import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { CatalogCard, CatalogSearch, EmptyState, PageHeader } from "@/components/catalogue"
import { useCatalogue } from "@/hooks/useCatalogue"
import { EMBLEME_CATEGORIES, INSIGNE_CATEGORIES, type CatalogueRequest } from "@/types/Catalogue"

export type CatalogueEditorial = { sections: readonly string[]; article: string }

function normalized(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase()
}

export default function CataloguePage(props: CatalogueRequest & { editorial?: CatalogueEditorial; introKey?: string }) {
  const { kind, category } = props
  const { t } = useTranslation()
  const [search, setSearch] = useState("")
  const { items } = useCatalogue(props)
  const visible = useMemo(() => items.filter((item) =>
    normalized([item.name, item.meaning, item.discipline, item.placement, item.award, item.iconography, ...item.colors].filter(Boolean).join(" ")).includes(normalized(search))
  ), [items, search])
  const title = category ? t(`categories.${category}`) : t(`nav.${kind}`)
  const categories = kind === "insignes" ? INSIGNE_CATEGORIES : EMBLEME_CATEGORIES
  const editorial = props.editorial

  return <div className="page-container">
    <PageHeader eyebrow={t("common.nationalCode")} title={title} intro={t(props.introKey ?? (editorial ? `catalogue.${category}.intro` : `catalogue.${kind}Intro`))} />
    <nav className="category-nav" aria-label={t("common.categories")}>
      <Link to={`/${kind}`} aria-current={!category ? "page" : undefined}>{t("common.all")}</Link>
      {categories.map((value) => <Link key={value} to={value === "potager" ? "/potager/insignes" : value === "historique" ? "/insignes/historiques" : `/${kind}/${value === "gm" ? "croix" : value}`} aria-current={category === value ? "page" : undefined}>{t(`categories.${value}`)}</Link>)}
    </nav>
    {editorial && <section className="reading-panel">
      {editorial.sections.map((section) => <div key={section}><h2>{t(`catalogue.${category}.${section}Title`)}</h2><p>{t(`catalogue.${category}.${section}Text`)}</p></div>)}
    </section>}
    <CatalogSearch value={search} onChange={setSearch} />
    <EmptyState empty={!visible.length} />
    {visible.length > 0 && <><p className="result-count">{t("common.results", { count: visible.length })}</p><div className="catalog-grid">{visible.map((item) => <CatalogCard key={item.id} item={item} />)}</div></>}
  </div>
}
