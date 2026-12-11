import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { PageHeader, SourceBadge } from "@/components/catalogue"
import { historyEventSources } from "@/data/national-history"
import { historyResearchTimeline } from "@/data/history-research"
import { transmissionHistory, transmissionHistorySource } from "@/data/transmission-history"
import { dijonHistoryPoints, dijonHistoryPeriods, dijonHistorySource } from "@/data/dijon-history"
import { HistoryTimeline, type HistoryTimelineItem } from "@/components/history-timeline"
import transmissionPage20 from "@/assets/history/transmission-page20.jpg"
import dijonPage46 from "@/assets/history/dijon-code-page46.jpg"

export default function EvolutionPage() {
  const { t } = useTranslation()
  const researchItems: HistoryTimelineItem[] = historyResearchTimeline.map((event) => ({
    id: `research-${event.year}-${event.titleKey}`,
    year: event.year,
    date: t(event.dateKey),
    title: t(event.titleKey),
    text: t(event.textKey),
    source: event.sourceLabel,
    ...(event.sourceUrl ? { sourceUrl: event.sourceUrl } : {}),
    secondarySource: event.secondarySource,
  }))
  const transcriptionItems: HistoryTimelineItem[] = transmissionHistory.map((event, index) => ({
    id: `transmission-${event.year}-${index}`,
    year: event.year,
    date: event.date,
    title: t(event.titleKey),
    text: t(event.textKey),
    source: transmissionHistorySource,
  }))
  const timelineItems = [...researchItems, ...transcriptionItems].sort((a, b) => a.year - b.year || a.id.localeCompare(b.id))
  const dijonItems = (points: typeof dijonHistoryPoints): HistoryTimelineItem[] => points.map((point) => ({
    id: point.id,
    year: point.year,
    date: point.date,
    title: t(`history.dijonChronology.points.${point.id}.title`),
    text: t(`history.dijonChronology.points.${point.id}.text`),
    source: dijonHistorySource,
    ...(point.context ? { secondarySource: point.context } : {}),
    ...(point.to ? { to: point.to } : {}),
  }))

  return <div className="page-container article-page history-reading-page history-evolution-page">
    <PageHeader eyebrow={t("common.nationalCode")} title={t("nav.evolution")} intro={t("history.evolutionIntro")} />
    <p className="article-lead">{t("history.timeline.context")} {t("history.timeline.purpose")}</p>
    <figure className="article-figure article-figure-wide history-source-figure">
      <img src={transmissionPage20} alt={t("history.timeline.transmission.imageAlt")} loading="lazy" decoding="async" />
      <figcaption>{t("history.timeline.transmission.imageCaption")} <span>{transmissionHistorySource}</span></figcaption>
    </figure>
    <HistoryTimeline items={timelineItems} />
    <p className="small-note">{t("history.timeline.limit")}</p>
    <section id="chronologie-dijon" className="article-section history-dijon-chronology" aria-labelledby="history-dijon-title">
      <p className="eyebrow">{t("nav.history")} · Dijon</p>
      <h2 id="history-dijon-title">{t("history.dijonChronology.heading")}</h2>
      <p>{t("history.dijonChronology.intro")}</p>
      <p className="small-note">{t("history.dijonChronology.sourceNote")}</p>
      <figure className="article-figure article-figure-wide history-source-figure">
        <a href={dijonPage46} target="_blank" rel="noreferrer"><img src={dijonPage46} alt={t("history.dijonChronology.imageAlt")} loading="lazy" decoding="async" /></a>
        <figcaption>{t("history.dijonChronology.imageCaption")}</figcaption>
      </figure>
      <HistoryTimeline items={dijonItems(dijonHistoryPoints)} />
      <div className="history-section-heading"><h2>{t("history.dijonChronology.periodsHeading")}</h2><p>{t("history.dijonChronology.periodsIntro")}</p></div>
      <HistoryTimeline items={dijonItems(dijonHistoryPeriods)} />
    </section>
    <section className="article-section" aria-labelledby="history-modifications-title">
      <h2 id="history-modifications-title">{t("history.timeline.modificationsHeading")}</h2>
      <p>{t("history.timeline.modificationsIntro")}</p>
      <ul>{["owl", "articleXvii", "turnip", "edelweiss", "scissors", "swordThought", "grapeLeaf", "engineering"].map((item) => <li key={item}><strong>{t("history.timeline.modifications." + item + ".title")}.</strong> {t("history.timeline.modifications." + item + ".text")} <span className="small-note">{t("history.timeline.modifications." + item + ".limit")}</span></li>)}</ul>
      <SourceBadge source={historyEventSources.preface} />
    </section>
    <section className="article-section" aria-labelledby="history-announcements-title">
      <h2 id="history-announcements-title">{t("history.timeline.announcementsHeading")}</h2>
      <p>{t("history.timeline.announcementsIntro")}</p>
      <ul><li>{t("history.timeline.announcements.annexes")}</li><li>{t("history.timeline.announcements.epicene")}</li></ul>
      <p className="small-note">{t("history.timeline.announcementsLimit")}</p>
      <SourceBadge source={historyEventSources.preface} />
    </section>
    <nav className="history-reading-links" aria-label={t("history.journey.continue")}><Link to="/histoire/recul-et-renouveau">{t("history.revivalPage.title")} <span aria-hidden="true">↗</span></Link></nav>
  </div>
}
