import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { PageHeader } from "@/components/catalogue"
import { siteRoutes } from "@/site-map"
import type { FalucheKind } from "@/types/Guide"
import { falucheGuide } from "@/data/faluche-guide"
import alsacienneDiagram from "@/assets/faluches/type-alsacienne-code-137.jpg"
import montpellierDiagram from "@/assets/faluches/type-montpellieraine-code-137.jpg"
import alsaciennePhoto from "@/assets/faluches/faluche-alsacienne.jpg"

const diagrams: Partial<Record<FalucheKind, { src: string; alt: string }>> = {
  alsacienne: { src: alsacienneDiagram, alt: "faluches.alsacienne.diagramAlt" },
  montpellieraines: { src: montpellierDiagram, alt: "faluches.montpellieraines.diagramAlt" },
}

export default function FaluchesPage({ kind, titleKey }: { kind?: FalucheKind; titleKey: string }) {
  const { t } = useTranslation()
  const variants = siteRoutes.filter((item) => item.page.type === "faluches" && item.page.kind)

  if (!kind) return <div className="page-container faluche-guide">
    <PageHeader eyebrow={t("faluches.eyebrow")} title={t(titleKey)} intro={t("faluches.indexIntro")} />
    <div className="faluche-guide-intro">
      <p>{t("faluches.indexScope")}</p>
      <Link to="/rubans" className="faluche-inline-link">{t("faluches.ribbonsLink")} <ArrowRight size={16} aria-hidden="true" /></Link>
    </div>
    <div className="faluche-guide-heading"><h2>{t("faluches.indexHeading")}</h2><span>{t("faluches.typeCount")}</span></div>
    <ol className="faluche-index">
      {variants.map((item, index) => {
        if (item.page.type !== "faluches" || !item.page.kind) return null
        const variant = item.page.kind
        return <li key={item.path}>
          <Link className="faluche-index-link" to={item.path}>
            <span className="faluche-index-number">{String(index + 1).padStart(2, "0")}</span>
            <span className="faluche-index-main"><span className="faluche-index-focus">{t(`faluches.focus.${falucheGuide[variant].focus}`)}</span><strong>{t(item.key)}</strong><span>{t(`faluches.${variant}.signal`)}</span></span>
            <ArrowRight className="faluche-index-arrow" size={23} aria-hidden="true" />
          </Link>
        </li>
      })}
    </ol>
  </div>

  const entry = falucheGuide[kind]
  const contentKey = `faluches.${kind}`
  const relatedRoute = variants.find((item) => item.page.type === "faluches" && item.page.kind === entry.related)
  const diagram = diagrams[kind]
  return <div className="page-container faluche-guide faluche-detail">
    <Link className="faluche-back" to="/faluches"><ArrowLeft size={17} aria-hidden="true" />{t("faluches.backToIndex")}</Link>
    <div className="faluche-detail-hero">
      <div>
        <p className="faluche-index-focus">{t(`faluches.focus.${entry.focus}`)}</p>
        <h1>{t(titleKey)}</h1>
        <p className="faluche-detail-lead">{t(`${contentKey}.intro`)}</p>
      </div>
      <div className="faluche-key-feature"><span>{t("faluches.keyFeature")}</span><strong>{t(`${contentKey}.signal`)}</strong></div>
    </div>

    {diagram && <figure className="faluche-code-figure">
      <img src={diagram.src} alt={t(diagram.alt)} loading="lazy" decoding="async" />
      <figcaption>{t(`${contentKey}.diagramCaption`)}</figcaption>
    </figure>}

    <div className="faluche-detail-body">
      <nav className="faluche-detail-nav" aria-label={t("faluches.onThisPage")}>
        <span>{t("faluches.onThisPage")}</span>
        {entry.sections.map((section) => <a href={`#${section.id}`} key={section.id}>{t(`${contentKey}.${section.id}.title`)}</a>)}
      </nav>
      <div className="faluche-detail-sections">
        {entry.sections.map((section) => <section id={section.id} className="faluche-detail-section" key={section.id}>
          <h2>{t(`${contentKey}.${section.id}.title`)}</h2>
          <p>{t(`${contentKey}.${section.id}.text`)}</p>
          {section.points && <ul>{section.points.map((point) => <li key={point}>{t(`${contentKey}.${section.id}.points.${point}`)}</li>)}</ul>}
        </section>)}
        {kind === "montpellieraines" && <Link className="faluche-inline-link faluche-context-link" to="/histoire/rabelais">{t("faluches.montpellieraines.rabelaisLink")} <ArrowRight size={16} aria-hidden="true" /></Link>}
        {kind === "tourangelle" && <Link className="faluche-inline-link faluche-context-link" to="/folklore/OrdreVenereBitard">{t("faluches.tourangelle.bitardLink")} <ArrowRight size={16} aria-hidden="true" /></Link>}
        {kind === "alsacienne" && <figure className="faluche-photo-figure">
          <img src={alsaciennePhoto} alt={t("faluches.alsacienne.photoAlt")} loading="lazy" decoding="async" />
          <figcaption>{t("faluches.alsacienne.photoCaption")} · Pierre Rudloff, <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noreferrer">CC BY-SA 3.0</a> · <a href="https://commons.wikimedia.org/wiki/File:Faluche_alsacienne_ISEG.jpg" target="_blank" rel="noreferrer">Wikimedia Commons</a></figcaption>
        </figure>}
      </div>
    </div>

    <div className="faluche-detail-footer">
      <Link to="/faluches"><ArrowLeft size={17} aria-hidden="true" />{t("faluches.backToIndex")}</Link>
      {relatedRoute && <Link to={relatedRoute.path}><span>{t("faluches.compareWith")}</span><strong>{t(relatedRoute.key)}</strong><ArrowRight size={20} aria-hidden="true" /></Link>}
    </div>
  </div>
}
