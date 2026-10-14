import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react"
import { siteRoutes } from "@/site-map"
import type { FolkloreKind } from "@/types/Guide"
import { folkloreGuide } from "@/data/folklore-guide"

const allKinds: FolkloreKind[] = ["bitard", "basochards", "gadzarts", "blouse", "germany", "italy", "belgium", "spainPortugal", "poland"]

export default function FolklorePage({ kind, titleKey }: { kind?: FolkloreKind; titleKey: string }) {
  const { t } = useTranslation()
  const routeFor = (entry: FolkloreKind) => siteRoutes.find((route) => route.page.type === "folklore" && route.page.kind === entry)

  if (!kind) return <div className="page-container folklore-page">
    <header className="folklore-opening">
      <p className="eyebrow">{t("folklore.guide.eyebrow")}</p>
      <h1>{t(titleKey)}</h1>
      <p>{t("folklore.guide.indexIntro")}</p>
    </header>
    <p className="folklore-overview-note">{t("folklore.guide.indexScope")}</p>
    <section className="folklore-group" aria-labelledby="folklore-france-title">
      <div className="folklore-group-heading"><span>01</span><h2 id="folklore-france-title">{t("folklore.guide.france")}</h2></div>
      <ol className="folklore-list">
        {allKinds.filter((entry) => folkloreGuide[entry].group === "france").map((entry) => {
          const route = routeFor(entry)
          if (!route) return null
          return <li key={entry}><Link to={route.path}><img src={folkloreGuide[entry].image} alt="" loading="lazy" /><span className="folklore-list-focus">{folkloreGuide[entry].focus}</span><strong>{t(route.key)}</strong><span>{t("folklore.guide." + entry + ".summary")}</span><ArrowRight aria-hidden="true" /></Link></li>
        })}
      </ol>
    </section>
    <section className="folklore-group" aria-labelledby="folklore-europe-title">
      <div className="folklore-group-heading"><span>02</span><h2 id="folklore-europe-title">{t("folklore.guide.europe")}</h2></div>
      <ol className="folklore-list">
        {allKinds.filter((entry) => folkloreGuide[entry].group === "europe").map((entry) => {
          const route = routeFor(entry)
          if (!route) return null
          return <li key={entry}><Link to={route.path}><img src={folkloreGuide[entry].image} alt="" loading="lazy" /><span className="folklore-list-focus">{folkloreGuide[entry].focus}</span><strong>{t(route.key)}</strong><span>{t("folklore.guide." + entry + ".summary")}</span><ArrowRight aria-hidden="true" /></Link></li>
        })}
      </ol>
    </section>
  </div>

  const entry = folkloreGuide[kind]
  const base = "folklore.guide." + kind
  const index = allKinds.indexOf(kind)
  const next = routeFor(allKinds[(index + 1) % allKinds.length])
  return <div className="page-container folklore-page folklore-detail">
    <Link className="folklore-back" to="/folklore"><ArrowLeft size={17} aria-hidden="true" />{t("folklore.guide.back")}</Link>
    <header className="folklore-detail-header">
      <div>
        <p className="eyebrow">{t("folklore.guide." + entry.group)}</p>
        <h1>{t(titleKey)}</h1>
        <p className="folklore-detail-lead">{t(base + ".intro")}</p>
      </div>
      <figure className="folklore-hero-figure">
        <img src={entry.image} alt={t(base + ".imageAlt")} />
        <figcaption>{t(base + ".imageCaption")} <span>{t("folklore.guide.imageSource." + entry.imageOrigin, { pages: entry.localPages })}</span></figcaption>
      </figure>
    </header>
    <div className="folklore-detail-content">
      <nav aria-label={t("folklore.guide.onThisPage")} className="folklore-section-nav">
        <span>{t("folklore.guide.onThisPage")}</span>
        {entry.sections.map((section) => <a href={"#" + section.id} key={section.id}>{t(base + "." + section.id + ".title")}</a>)}
      </nav>
      <div className="folklore-article">
        {entry.sections.map((section, position) => <section id={section.id} className="folklore-section" key={section.id}>
          <span className="folklore-section-number">0{position + 1}</span>
          <div><h2>{t(base + "." + section.id + ".title")}</h2><p>{t(base + "." + section.id + ".text")}</p>
            {section.points && <ul>{section.points.map((point) => <li key={point}>{t(base + "." + section.id + ".points." + point)}</li>)}</ul>}
          </div>
        </section>)}
        {entry.related && <Link className="folklore-related" to={entry.related.path}><span>{t("folklore.guide.related")}</span><strong>{t(entry.related.titleKey)}</strong><ArrowRight size={19} aria-hidden="true" /></Link>}
        <aside className="folklore-sources" aria-label={t("folklore.guide.sourcesHeading")}>
          <h2>{t("folklore.guide.sourcesHeading")}</h2>
          <p>{t("folklore.guide.localSource", { pages: entry.localPages })}</p>
          {entry.sources.length > 0 && <ul>{entry.sources.map((source) => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.title}<ExternalLink size={14} aria-hidden="true" /></a></li>)}</ul>}
        </aside>
      </div>
    </div>
    <nav className="folklore-footer" aria-label={t("folklore.guide.continue")}>
      <Link to="/folklore"><ArrowLeft size={17} aria-hidden="true" />{t("folklore.guide.back")}</Link>
      {next && <Link to={next.path}><span>{t("folklore.guide.next")}</span><strong>{t(next.key)}</strong><ArrowRight size={20} aria-hidden="true" /></Link>}
    </nav>
  </div>
}
