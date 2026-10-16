import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { PageHeader, SourceBadge } from "@/components/catalogue"
import { Button } from "@/components/ui/button"
import { national } from "@/data/national-source"

export default function PotagerHistoryPage() {
  const { t } = useTranslation()
  return <div className="page-container"><PageHeader eyebrow={t("common.nationalCode")} title={t("nav.potagerHistory")} intro={t("stories.potagerIntro")} />
    <section className="article-section">
      <h2>{t("stories.potagerHeading")}</h2>
      <p>{t("stories.potagerText")}</p>
      <SourceBadge source={{ ...national("XII"), page: 11 }} />
      <h3>{t("stories.potagerAnnexHeading")}</h3>
      <p>{t("stories.potagerNationalAnnex")}</p>
      <SourceBadge source={{ ...national("Annexe 4.d"), page: 9 }} />
      <Button asChild variant="outline"><Link to="/potager/insignes">{t("nav.potagerInsignes")}</Link></Button>
    </section>
    <section className="article-section"><h2>{t("stories.potagerLocalHeading")}</h2><p>{t("stories.potagerLocalSource")}</p><p className="small-note">{t("stories.potagerLocalReference")}</p></section>
  </div>
}
