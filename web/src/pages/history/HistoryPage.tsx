import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { SourceBadge } from "@/components/catalogue"
import { historyJourney } from "@/data/history-journey"
import { editorialStories } from "@/data/editorial-stories"
import { historyResearchSources } from "@/data/history-research"
import { HistoryTimeline, type HistoryTimelineItem } from "@/components/history-timeline"
import merwartImage from "@/assets/faluches/etudiants-mi-careme-1896.jpg"
import { national } from "@/data/national-source"

export default function HistoryOverviewPage() {
  const { t } = useTranslation()
  const journeyItems: HistoryTimelineItem[] = historyJourney.map((stop) => ({
    id: stop.id, year: stop.year, date: t(stop.dateKey), title: t(stop.titleKey), text: t(stop.textKey),
    source: stop.source, sourceUrl: stop.sourceUrl, secondarySource: stop.secondarySource, to: stop.to, level: stop.level,
  }))
  const chapters = [
    { to: "/histoire/origines", title: t("nav.origins"), description: t("history.originsCard") },
    { to: "/histoire/bologne-1888", title: t("history.bolognaPage.title"), description: t("history.bolognaPage.summary") },
    { to: "/histoire/evolution", title: t("nav.evolution"), description: t("history.evolutionCard") },
    { to: "/histoire/recul-et-renouveau", title: t("history.revivalPage.title"), description: t("history.revivalPage.summary") },
  ]
  const figures = ["bacchus", "gambrinus", "rabelais"] as const
  return <div className="page-container history-experience">
    <header className="history-opening">
      <div className="history-opening-copy">
        <p className="eyebrow">{t("history.journey.kicker")}</p>
        <h1>{t("history.journey.title")}</h1>
        <p className="history-opening-lead">{t("history.journey.lead")}</p>
        <a className="history-text-link" href="#frise">{t("history.journey.start")} <span aria-hidden="true">↓</span></a>
      </div>
      <figure className="history-opening-image">
        <img src={merwartImage} alt={t("history.research.micareme.imageAlt")} decoding="async" />
        <figcaption>{t("history.research.micareme.imageCaption")} <a href={historyResearchSources.merwart} target="_blank" rel="noreferrer">{t("history.imageCredit")} Paul Merwart / Wikimedia Commons</a></figcaption>
      </figure>
    </header>
    <nav className="history-chapter-nav" aria-label={t("history.journey.sectionsLabel")}>
      <a href="#frise"><span>01</span>{t("history.journey.timelineHeading")}</a>
      <a href="#traditions"><span>02</span>{t("nav.traditions")}</a>
      <a href="#figures"><span>03</span>{t("history.journey.figuresHeading")}</a>
    </nav>
    <section className="history-preface" aria-labelledby="history-preface-title">
      <p className="eyebrow">{t("history.journey.readingNote")}</p>
      <h2 id="history-preface-title">{t("history.overviewHeading")}</h2>
      <p>{t("history.overviewIdentity")}</p>
      <SourceBadge source={national("I")} />
      <p className="small-note">{t("history.journey.levelNote")}</p>
    </section>
    <nav className="history-chapter-index" aria-labelledby="history-chapters-title">
      <h2 id="history-chapters-title">{t("history.sections.chaptersHeading")}</h2>
      <ol>{chapters.map((chapter, index) => <li key={chapter.to}><Link to={chapter.to}>
        <span className="chapter-number">0{index + 1}</span><strong>{chapter.title}</strong><span className="chapter-description">{chapter.description}</span><span aria-hidden="true">↗</span>
      </Link></li>)}</ol>
    </nav>
    <section id="frise" className="history-chronology" aria-labelledby="history-frise-title">
      <div className="history-section-heading"><p className="eyebrow">01 / {t("history.journey.sectionsLabel")}</p><h2 id="history-frise-title">{t("history.journey.timelineHeading")}</h2><p>{t("history.journey.timelineIntro")}</p></div>
      <HistoryTimeline items={journeyItems} journey />
      <p className="history-afterword"><Link className="history-text-link" to="/histoire/evolution#chronologie-dijon">{t("history.journey.fullTimeline")} <span aria-hidden="true">↗</span></Link></p>
    </section>
    <section id="traditions" className="history-feature" aria-labelledby="history-traditions-title">
      <p className="eyebrow">02 / {t("history.journey.sectionsLabel")}</p>
      <div><h2 id="history-traditions-title">{t("history.journey.traditionsHeading")}</h2><p>{t("history.traditionsIntro")}</p><p>{t("history.affiliationText")}</p><Link className="history-text-link" to="/histoire/traditions">{t("history.journey.exploreTraditions")} <span aria-hidden="true">↗</span></Link></div>
    </section>
    <section id="figures" className="history-figures" aria-labelledby="history-figures-title">
      <div className="history-section-heading"><p className="eyebrow">03 / {t("history.journey.sectionsLabel")}</p><h2 id="history-figures-title">{t("history.journey.figuresHeading")}</h2><p>{t("history.journey.figuresIntro")}</p></div>
      <div className="history-figure-list">{figures.map((figure, index) => <article className="history-figure-teaser" key={figure}>
        <Link to={`/histoire/${figure}`} aria-label={`${t("history.journey.discoverFigure")} ${t(`nav.${figure}`)}`}>
          <span className="history-figure-number">0{index + 1}</span>
          <img src={editorialStories[figure].versions[0].images[0].src} alt={t(editorialStories[figure].versions[0].images[0].altKey)} loading="lazy" decoding="async" />
          <span className="history-figure-copy"><strong>{t(`nav.${figure}`)}</strong><span>{t(`history.journey.figures.${figure}`)}</span></span>
          <span className="history-figure-arrow" aria-hidden="true">↗</span>
        </Link>
      </article>)}</div>
    </section>
  </div>
}
