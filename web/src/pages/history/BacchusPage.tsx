import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { PageHeader, SourceBadge } from "@/components/catalogue"
import { Button } from "@/components/ui/button"
import { EditorialStoryVersions } from "@/components/editorial-story"
import { national } from "@/data/national-source"

export default function BacchusPage() {
  const { t } = useTranslation()
  return <div className="page-container article-page history-reading-page history-figure-page">
    <PageHeader eyebrow={t("history.journey.figuresHeading")} title="Bacchus" intro={t("stories.transcripts.bacchus.intro")} />
    <EditorialStoryVersions storyId="bacchus" />
    <section className="article-section history-rule-aside">
      <h2>{t("stories.transcripts.bacchus.nationalHeading")}</h2>
      <p>{t("stories.transcripts.bacchus.nationalMeaning")}</p>
      <SourceBadge source={national("VIII et annexe 4.a")} />
      <Button asChild variant="outline"><Link to="/insignes/croix">{t("stories.viewAwarded")}</Link></Button>
    </section>
    <nav className="history-reading-links" aria-label={t("history.journey.continue")}><Link to="/histoire/gambrinus">{t("nav.gambrinus")} <span aria-hidden="true">↗</span></Link></nav>
  </div>
}
