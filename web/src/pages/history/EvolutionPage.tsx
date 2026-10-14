import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { PageHeader, SourceBadge } from "@/components/catalogue"
import { historyEventSources } from "@/data/national-history"
import { historyResearchTimeline } from "@/data/history-research"
import { transmissionHistory, transmissionHistorySource } from "@/data/transmission-history"
import { HistoryTimeline, type HistoryTimelineItem } from "@/components/history-timeline"
import transmissionPage20 from "@/assets/history/transmission-page20.jpg"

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

  return <div className="page-container article-page history-reading-page history-evolution-page">
    <PageHeader eyebrow={t("common.nationalCode")} title={t("nav.evolution")} intro={t("history.evolutionIntro")} />
    <p className="article-lead">{t("history.timeline.context")} {t("history.timeline.purpose")}</p>
    <figure className="article-figure article-figure-wide history-source-figure">
      <img src={transmissionPage20} alt={t("history.timeline.transmission.imageAlt")} loading="lazy" decoding="async" />
      <figcaption>{t("history.timeline.transmission.imageCaption")} <span>{transmissionHistorySource}</span></figcaption>
    </figure>
    <HistoryTimeline items={timelineItems} />
    <p className="small-note">{t("history.timeline.limit")}</p>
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
