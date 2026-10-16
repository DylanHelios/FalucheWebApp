import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { PageHeader } from "@/components/catalogue"
import { EditorialStoryVersions } from "@/components/editorial-story"

export default function RabelaisPage() {
  const { t } = useTranslation()
  return <div className="page-container article-page history-reading-page history-figure-page">
    <PageHeader eyebrow={t("history.journey.figuresHeading")} title={t("nav.rabelais")} intro={t("stories.transcripts.rabelais.intro")} />
    <EditorialStoryVersions storyId="rabelais" />
    <nav className="history-reading-links" aria-label={t("history.journey.continue")}><Link to="/histoire">{t("nav.history")} <span aria-hidden="true">↗</span></Link></nav>
  </div>
}
