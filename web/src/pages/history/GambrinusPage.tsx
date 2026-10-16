import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { PageHeader } from "@/components/catalogue"
import { EditorialStoryVersions } from "@/components/editorial-story"

export default function GambrinusPage() {
  const { t } = useTranslation()
  return <div className="page-container article-page history-reading-page history-figure-page">
    <PageHeader eyebrow={t("history.journey.figuresHeading")} title="Gambrinus" intro={t("stories.transcripts.gambrinus.intro")} />
    <EditorialStoryVersions storyId="gambrinus" />
    <nav className="history-reading-links" aria-label={t("history.journey.continue")}><Link to="/histoire/rabelais">{t("nav.rabelais")} <span aria-hidden="true">↗</span></Link></nav>
  </div>
}
