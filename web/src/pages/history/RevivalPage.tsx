import { useTranslation } from "react-i18next"
import { historyResearchTimeline } from "@/data/history-research"
import { HistoryResearchPage, type HistoryTimelineItem } from "@/components/history-timeline"

export default function RevivalHistoryPage() {
  const { t } = useTranslation()
  const items: HistoryTimelineItem[] = historyResearchTimeline.filter((event) => event.year >= 1968).map((event) => ({
    id: `revival-${event.year}-${event.titleKey}`,
    year: event.year,
    date: t(event.dateKey),
    title: t(event.titleKey),
    text: t(event.textKey),
    source: event.sourceLabel,
    ...(event.sourceUrl ? { sourceUrl: event.sourceUrl } : {}),
    secondarySource: event.secondarySource,
  }))
  return <HistoryResearchPage title={t("history.revivalPage.title")} intro={t("history.revivalPage.intro")} events={items} next={[{ to: "/histoire/traditions", label: t("nav.traditions") }]} />
}
