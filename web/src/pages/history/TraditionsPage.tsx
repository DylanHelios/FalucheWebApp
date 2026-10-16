import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { PageHeader, SourceBadge } from "@/components/catalogue"
import { national } from "@/data/national-source"

export default function TraditionsPage() {
  const { t } = useTranslation()
  return <div className="page-container article-page history-reading-page">
    <PageHeader eyebrow={t("nav.history")} title={t("nav.traditions")} intro={t("history.traditionsIntro")} />
    <p className="history-reading-lead">{t("history.journey.traditionsLead")}</p>
    <div className="history-traditions-flow">
      <section className="article-section" aria-labelledby="traditions-port">
        <p className="eyebrow">01 / {t("nav.traditions")}</p>
        <h2 id="traditions-port">{t("history.wearingHeading")}</h2>
        <p>{t("history.wearingText")}</p>
      </section>
      <section className="article-section" aria-labelledby="traditions-appartenance">
        <p className="eyebrow">02 / {t("nav.traditions")}</p>
        <h2 id="traditions-appartenance">{t("history.affiliationHeading")}</h2>
        <p>{t("history.affiliationText")}</p>
      </section>
    </div>
    <section className="article-section"><p className="small-note">{t("history.journey.traditionsScope")}</p><SourceBadge source={national("II")} /></section>
    <nav className="history-reading-links" aria-label={t("history.journey.continue")}>
      <Link to="/histoire/bacchus">{t("nav.bacchus")} <span aria-hidden="true">↗</span></Link>
    </nav>
    <nav className="history-reading-links history-related-links" aria-label={t("history.sections.relatedHeading")}>
      <p className="eyebrow">{t("history.sections.relatedHeading")}</p>
      <Link to="/acteurs">{t("nav.actors")} <span aria-hidden="true">↗</span></Link>
      <Link to="/insignes">{t("nav.insignes")} <span aria-hidden="true">↗</span></Link>
      <Link to="/couleurs">{t("nav.couleurs")} <span aria-hidden="true">↗</span></Link>
    </nav>
  </div>
}
