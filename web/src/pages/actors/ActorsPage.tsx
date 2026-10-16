import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { actorRoles } from "@/site-map"

export default function ActorsPage() {
  const { t } = useTranslation()
  return <div className="page-container article-page actors-page">
    <header className="actors-intro">
      <p className="eyebrow">{t("actors.eyebrow")}</p>
      <h1>{t("nav.actors")}</h1>
      <p>{t("actors.intro")}</p>
    </header>
    <nav className="actors-index" aria-label={t("actors.indexLabel")}>
      {actorRoles.map((role, index) => <a href={`#acteur-${role}`} key={role}><span>0{index + 1}</span>{t(`actors.roles.${role}.title`)}</a>)}
    </nav>
    <p className="actors-reading-note">{t("actors.readingNote")}</p>
    <div className="actors-roles">
      {actorRoles.map((role, index) => <section className="actors-role" id={`acteur-${role}`} key={role} aria-labelledby={`acteur-${role}-title`}>
        <div className="actors-role-index"><span>0{index + 1}</span><span>{t(`actors.roles.${role}.group`)}</span></div>
        <div className="actors-role-copy">
          <h2 id={`acteur-${role}-title`}>{t(`actors.roles.${role}.title`)}</h2>
          <p className="actors-role-lead">{t(`actors.roles.${role}.lead`)}</p>
          <Link className="history-text-link" to={`/acteurs/${role}`}>{t("actors.readRole")} <span aria-hidden="true">↗</span></Link>
        </div>
      </section>)}
    </div>
    <section className="actors-afterword" aria-labelledby="actors-afterword-title">
      <p className="eyebrow">{t("actors.afterwordEyebrow")}</p>
      <h2 id="actors-afterword-title">{t("actors.afterwordTitle")}</h2>
      <p>{t("actors.afterwordText")}</p>
      <div className="actors-related">
        <Link className="history-text-link" to="/histoire/traditions">{t("actors.traditionsLink")} <span aria-hidden="true">↗</span></Link>
        <Link className="history-text-link" to="/insignes/croix">{t("actors.insignesLink")} <span aria-hidden="true">↗</span></Link>
      </div>
    </section>
  </div>
}
