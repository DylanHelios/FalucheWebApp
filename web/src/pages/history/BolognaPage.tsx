import { useTranslation } from "react-i18next"
import { historyResearchTimeline, historyResearchSources } from "@/data/history-research"
import { HistoryResearchPage, type HistoryTimelineItem } from "@/components/history-timeline"
import merwartImage from "@/assets/faluches/etudiants-mi-careme-1896.jpg"

export default function BolognaHistoryPage() {
  const { t } = useTranslation()
  const items: HistoryTimelineItem[] = historyResearchTimeline.filter((event) => event.year === 1888 || event.year === 1890 || event.year === 1896).map((event) => ({
    id: `bologna-${event.year}`,
    year: event.year,
    date: t(event.dateKey),
    title: t(event.titleKey),
    text: t(event.textKey),
    source: event.sourceLabel,
    ...(event.sourceUrl ? { sourceUrl: event.sourceUrl } : {}),
    secondarySource: event.secondarySource,
  }))
  return <HistoryResearchPage title={t("history.bolognaPage.title")} intro={t("history.bolognaPage.intro")} events={items} image={{
    src: merwartImage,
    alt: t("history.research.micareme.imageAlt"),
    caption: t("history.research.micareme.imageCaption"),
    credit: "Paul Merwart / Wikimedia Commons, domaine public",
    href: historyResearchSources.merwart,
  }} next={[{ to: "/histoire/evolution", label: t("nav.evolution") }]} />
}
