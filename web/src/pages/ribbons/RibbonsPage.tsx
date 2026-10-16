import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { PageHeader, SourceBadge } from "@/components/catalogue"
import ribbonFaluchePhoto from "@/assets/faluches/faluche-lyonnaise-corpo.jpg"
import ribbonSewingAnnex from "@/assets/faluches/annexe-1-couture-code-137.png"
import { national } from "@/data/national-source"

export default function RibbonPage() {
  const { t } = useTranslation()
  const sections = [
    { id: "circulaire", number: "01", letters: [], title: "circularRibbon", question: "circularQuestion", body: "circularBody", detail: "circularDetail", source: "VI–VII", links: [{ to: "/couleurs", label: "nav.couleurs" }, { to: "/emblemes", label: "nav.emblemes" }] },
    { id: "ville-etudes", number: "02", letters: ["a", "i"], title: "cityRibbon", question: "cityQuestion", body: "cityBody", detail: "cityDetail", source: "X.1", links: [] },
    { id: "association", number: "03", letters: ["b", "b1", "b2", "c"], title: "associationRibbon", question: "associationQuestion", body: "associationBody", detail: "associationDetail", source: "X.2–3", links: [] },
    { id: "elu", number: "04", letters: ["d"], title: "electedRibbon", question: "electedQuestion", body: "electedBody", detail: "electedDetail", source: "X.4", links: [{ to: "/insignes/elu", label: "categories.elu" }] },
    { id: "province", number: "05", letters: ["f", "h"], title: "provinceRibbon", question: "provinceQuestion", body: "provinceBody", detail: "provinceDetail", source: "X.5", links: [{ to: "/insignes/region", label: "categories.region" }] },
    { id: "ville-naissance", number: "06", letters: ["e", "g"], title: "birthCityRibbon", question: "birthCityQuestion", body: "birthCityBody", detail: "birthCityDetail", source: "X.5", links: [] },
  ]
  return <div className="page-container article-page ribbon-page">
    <PageHeader eyebrow={t("common.nationalCode")} title={t("nav.rubans")} intro={t("stories.ribbonIntro")} />
    <p className="ribbon-lead">{t("stories.ribbonGuide.lead")}</p>
    <nav className="ribbon-jump-nav" aria-label={t("stories.ribbonGuide.sectionsLabel")}>
      <a href="#lire-rubans">{t("stories.ribbonGuide.readDiagram")}</a>
      <a href="#couture">{t("stories.ribbonGuide.sewingHeading")}</a>
      <a href="#origine-couleurs">{t("stories.ribbonGuide.originHeading")}</a>
      <a href="#circulaire">{t("stories.circularRibbon")}</a>
      <a href="#ville-etudes">{t("stories.cityRibbon")}</a>
      <a href="#association">{t("stories.associationRibbon")}</a>
      <a href="#elu">{t("stories.electedRibbon")}</a>
      <a href="#province">{t("stories.provinceRibbon")}</a>
      <a href="#ville-naissance">{t("stories.birthCityRibbon")}</a>
    </nav>
    <section id="lire-rubans" className="ribbon-introduction" aria-labelledby="ribbon-introduction-title">
      <div className="ribbon-introduction-copy">
        <p className="eyebrow">{t("stories.ribbonGuide.readDiagram")}</p>
        <h2 id="ribbon-introduction-title">{t("stories.ribbonGuide.twoZonesHeading")}</h2>
        <p>{t("stories.ribbonGuide.twoZonesText")}</p>
        <SourceBadge source={national("V")} />
      </div>
      <figure className="ribbon-figure">
        <img src={ribbonFaluchePhoto} alt={t("stories.ribbonGuide.photoAlt")} decoding="async" />
        <figcaption>{t("stories.ribbonGuide.photoCaption")} <a href="https://commons.wikimedia.org/wiki/File:Faluche_lyonnaise_%C3%A0_la_mode_Corpo.jpg" target="_blank" rel="noreferrer">Droopy / Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noreferrer">CC BY-SA 3.0</a></figcaption>
      </figure>
    </section>
    <section id="couture" className="ribbon-sewing" aria-labelledby="ribbon-sewing-title">
      <div className="ribbon-sewing-copy">
        <p className="eyebrow">{t("stories.ribbonGuide.sewingEyebrow")}</p>
        <h2 id="ribbon-sewing-title">{t("stories.ribbonGuide.sewingHeading")}</h2>
        <p>{t("stories.ribbonGuide.sewingText")}</p>
        <p className="small-note">{t("stories.ribbonGuide.sewingScope")}</p>
        <p className="ribbon-annex-source">{t("stories.ribbonGuide.sewingSource")}</p>
      </div>
      <div className="ribbon-annex-zones">
        <h3>{t("stories.ribbonGuide.sewingZonesHeading")}</h3>
        <dl>{["A", "B", "C", "D"].map((letter) => <div key={letter}><dt>{letter}</dt><dd>{t(`stories.ribbonGuide.annexLetters.${letter}`)}</dd></div>)}</dl>
      </div>
    </section>
    <div className="ribbon-reading-layout">
      <aside className="ribbon-sticky-map" aria-label={t("stories.ribbonGuide.sewingHeading")}>
        <figure className="ribbon-sewing-figure"><img src={ribbonSewingAnnex} alt={t("stories.ribbonGuide.sewingAlt")} loading="lazy" decoding="async" /><figcaption>{t("stories.ribbonGuide.sewingCaption")}</figcaption></figure>
      </aside>
      <div className="ribbon-chapters" aria-label={t("stories.ribbonGuide.sectionsLabel")}>
        <section id="origine-couleurs" className="ribbon-origin" aria-labelledby="ribbon-origin-title">
          <p className="eyebrow">{t("stories.ribbonGuide.originEyebrow")}</p>
          <h2 id="ribbon-origin-title">{t("stories.ribbonGuide.originHeading")}</h2>
          <p>{t("stories.ribbonGuide.originText")}</p>
          <p className="small-note">{t("stories.ribbonGuide.originLimit")}</p>
          <SourceBadge source={national("VI")} />
          <Link className="history-text-link" to="/histoire/origines">{t("stories.ribbonGuide.historyLink")} <span aria-hidden="true">↗</span></Link>
        </section>
        {sections.map((section) => <section className="ribbon-chapter" id={section.id} key={section.id} aria-labelledby={`ribbon-${section.id}-title`}>
          <div className="ribbon-chapter-index"><span>{section.number}</span><span>{section.source}</span></div>
          <div className="ribbon-chapter-content">
            <p className="eyebrow">{t(`stories.ribbonGuide.${section.question}`)}</p>
            <h2 id={`ribbon-${section.id}-title`}>{t(`stories.${section.title}`)}</h2>
            <p>{t(`stories.ribbonGuide.${section.body}`)}</p>
            <p className="ribbon-chapter-detail">{t(`stories.ribbonGuide.${section.detail}`)}</p>
            {section.letters.length ? <div className="ribbon-chapter-letters">
              <p className="eyebrow">{t("stories.ribbonGuide.sewingMarkerLabel")}</p>
              <dl>{section.letters.map((letter) => <div key={letter}><dt>{letter}</dt><dd>{t(`stories.ribbonGuide.annexLetters.${letter}`)}</dd></div>)}</dl>
            </div> : <p className="ribbon-circular-note">{t("stories.ribbonGuide.circularOutsideDiagram")}</p>}
            <SourceBadge source={national(section.source)} />
            {section.links.length > 0 && <div className="ribbon-chapter-links">{section.links.map((link) => <Link className="history-text-link" to={link.to} key={link.to}>{t(link.label)} <span aria-hidden="true">↗</span></Link>)}</div>}
          </div>
        </section>)}
      </div>
    </div>
  </div>
}
