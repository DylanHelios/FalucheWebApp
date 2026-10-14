import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { type ActorRole } from "@/types/Guide"
import { actorGuide } from "@/data/actor-guide"

export default function ActorPage({ role, crossImage }: { role: ActorRole; crossImage?: string }) {
  const { t } = useTranslation()
  const sections = actorGuide[role]
  const related: Record<ActorRole, ActorRole[]> = {
    sympathisant: ["impetrant", "faluchard"],
    impetrant: ["pm", "gm"],
    faluchard: ["pm", "gc", "gm"],
    pm: ["impetrant", "faluchard"],
    gc: ["gm", "impetrant"],
    gm: ["gc", "faluchard"],
    "honoris-causa": ["sympathisant", "faluchard"],
  }
  const base = `actors.roles.${role}`
  return <div className="page-container article-page actor-detail-page">
    <Link className="history-text-link actor-back" to="/acteurs"><span aria-hidden="true">←</span> {t("actors.backToIndex")}</Link>
    <header className="actor-detail-intro">
      <p className="eyebrow">{t(base + ".group")}</p>
      <h1>{t(base + ".title")}</h1>
      <p>{t(base + ".pageLead")}</p>
    </header>
    <nav className="actor-detail-index" aria-label={t("actors.detailIndexLabel")}>
      {sections.map(({ id }, index) => <a href={`#${role}-${id}`} key={id}><span>{String(index + 1).padStart(2, "0")}</span>{t(`${base}.sections.${id}.title`)}</a>)}
    </nav>
    <div className="actor-detail-sections">
      {sections.map(({ id, points }, index) => <section id={`${role}-${id}`} key={id} aria-labelledby={`${role}-${id}-title`}>
        <span className="actor-detail-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
        <div className="actor-detail-copy">
          <h2 id={`${role}-${id}-title`}>{t(`${base}.sections.${id}.title`)}</h2>
          <p>{t(`${base}.sections.${id}.text`)}</p>
          {points && <ul>{Array.from({ length: points }, (_, point) => <li key={point}>{t(`${base}.sections.${id}.points.${point + 1}`)}</li>)}</ul>}
          {id === "cross" && crossImage && <figure className="actor-cross-figure">
            <img src={crossImage} alt={t(`${base}.crossAlt`)} loading="lazy" />
            <figcaption>{t(`${base}.crossCaption`)}</figcaption>
          </figure>}
        </div>
      </section>)}
    </div>
    <nav className="actor-related" aria-label={t("actors.relatedLabel")}>
      <p className="eyebrow">{t("actors.relatedLabel")}</p>
      {related[role].map((other) => <Link className="history-text-link" key={other} to={`/acteurs/${other}`}>{t(`actors.roles.${other}.title`)} <span aria-hidden="true">↗</span></Link>)}
      <Link className="history-text-link" to="/acteurs">{t("actors.backToIndex")} <span aria-hidden="true">↗</span></Link>
    </nav>
  </div>
}
