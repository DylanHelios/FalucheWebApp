import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { PageHeader, SourceBadge } from "@/components/catalogue"
import { national } from "@/data/national-source"

export default function OriginsPage() {
  const { t } = useTranslation()
  return <div className="page-container article-page history-reading-page">
    <PageHeader eyebrow={t("nav.history")} title={t("nav.origins")} intro={t("history.originsIntro")} />
    <p className="history-reading-lead">{t("history.journey.originsLead")}</p>
    <ol className="article-timeline history-origin-sequence">
      <li>
        <p className="eyebrow">{t("history.bolognaDate")}</p>
        <h2>{t("history.bolognaHeading")}</h2>
        <p>{t("history.bolognaText")}</p>
      </li>
      <li>
        <p className="eyebrow">{t("history.officializationDate")}</p>
        <h2>{t("history.officializationHeading")}</h2>
        <p>{t("history.officializationText")}</p>
      </li>
    </ol>
    <section className="article-section">
      <p>{t("history.scopeNote")}</p>
      <SourceBadge source={national("I")} />
    </section>
    <section className="history-reading-next" aria-labelledby="history-origins-next"><p className="eyebrow">{t("history.journey.continue")}</p><h2 id="history-origins-next">{t("history.bolognaPage.title")}</h2><p>{t("history.bolognaPage.summary")}</p><Link className="history-text-link" to="/histoire/bologne-1888">{t("history.journey.readChapter")} <span aria-hidden="true">↗</span></Link></section>
  </div>
}
