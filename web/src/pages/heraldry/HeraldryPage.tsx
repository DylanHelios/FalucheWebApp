import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"

export default function HeraldryPage() {
  const { t } = useTranslation()
  const guide = "stories.heraldryGuide"
  const enamels = ["gueules", "azur", "sable", "sinople", "pourpre"] as const
  const metals = ["or", "argent"] as const
  const furs = ["hermine", "contreHermine", "vair", "contreVair"] as const
  return <div className="page-container article-page heraldry-page">
    <header className="heraldry-hero">
      <div className="heraldry-hero-copy">
        <p className="eyebrow">{t(`${guide}.eyebrow`)}</p>
        <h1>{t("nav.heraldique")}</h1>
        <p className="heraldry-lead">{t("stories.heraldryIntro")}</p>
        <a className="history-text-link" href="#lire-emaux">{t(`${guide}.start`)} <span aria-hidden="true">↓</span></a>
      </div>
      <figure className="heraldry-hero-figure">
        <svg viewBox="0 0 260 300" aria-hidden="true" focusable="false">
          <path d="M18 18h224v153c0 55-45 94-112 115C63 265 18 226 18 171Z" fill="#163e72" stroke="#e8dcbf" strokeWidth="5" />
          <path d="M130 20h110v151c0 55-44 92-110 113Z" fill="#e9bd61" />
          <path d="M130 20v264" fill="none" stroke="#e8dcbf" strokeWidth="4" />
          <path d="m72 94 8 22 23 1-18 14 6 22-19-13-19 13 6-22-18-14 23-1Z" fill="#e9bd61" />
          <path d="m188 94 8 22 23 1-18 14 6 22-19-13-19 13 6-22-18-14 23-1Z" fill="#163e72" />
        </svg>
        <figcaption>{t(`${guide}.illustrationCaption`)}</figcaption>
      </figure>
    </header>
    <nav className="heraldry-jump-nav" aria-label={t(`${guide}.sectionsLabel`)}>
      <a href="#lire-emaux">{t(`${guide}.meaningTitle`)}</a>
      <a href="#palette">{t(`${guide}.paletteTitle`)}</a>
      <a href="#fourrures">{t(`${guide}.fursTitle`)}</a>
      <a href="#composer">{t(`${guide}.composeTitle`)}</a>
      <a href="#sources-heraldiques">{t(`${guide}.sourcesTitle`)}</a>
    </nav>
    <section id="lire-emaux" className="heraldry-definition" aria-labelledby="heraldry-meaning-title">
      <p className="eyebrow">01 / {t(`${guide}.sectionsLabel`)}</p>
      <h2 id="heraldry-meaning-title">{t(`${guide}.meaningTitle`)}</h2>
      <div className="heraldry-definition-copy">
        <p>{t(`${guide}.meaningBroad`)}</p>
        <p>{t(`${guide}.meaningNarrow`)}</p>
      </div>
      <p className="heraldry-aside">{t(`${guide}.wordOrigin`)}</p>
    </section>
    <section id="palette" className="heraldry-palette" aria-labelledby="heraldry-palette-title">
      <div className="heraldry-section-heading"><p className="eyebrow">02 / {t(`${guide}.sectionsLabel`)}</p><h2 id="heraldry-palette-title">{t(`${guide}.paletteTitle`)}</h2><p>{t(`${guide}.paletteIntro`)}</p></div>
      <div className="heraldry-palette-group">
        <h3>{t(`${guide}.enamelsTitle`)} <span>05</span></h3>
        <ol className="heraldry-tincture-list">{enamels.map((name, index) => <li key={name}>
          <span className={`heraldry-swatch heraldry-swatch-${name}`} aria-hidden="true" />
          <span className="heraldry-tincture-copy"><strong>{t(`${guide}.colors.${name}.name`)}</strong><span>{t(`${guide}.colors.${name}.plain`)}</span></span>
          <span className="heraldry-list-number" aria-hidden="true">0{index + 1}</span>
        </li>)}</ol>
      </div>
      <div className="heraldry-palette-group heraldry-metals">
        <h3>{t(`${guide}.metalsTitle`)} <span>02</span></h3>
        <ol className="heraldry-tincture-list">{metals.map((name, index) => <li key={name}>
          <span className={`heraldry-swatch heraldry-swatch-${name}`} aria-hidden="true" />
          <span className="heraldry-tincture-copy"><strong>{t(`${guide}.colors.${name}.name`)}</strong><span>{t(`${guide}.colors.${name}.plain`)}</span></span>
          <span className="heraldry-list-number" aria-hidden="true">0{index + 1}</span>
        </li>)}</ol>
      </div>
      <p className="small-note">{t(`${guide}.shadeNote`)}</p>
    </section>
    <section id="fourrures" className="heraldry-furs" aria-labelledby="heraldry-furs-title">
      <p className="eyebrow">03 / {t(`${guide}.sectionsLabel`)}</p>
      <h2 id="heraldry-furs-title">{t(`${guide}.fursTitle`)}</h2>
      <p>{t(`${guide}.fursIntro`)}</p>
      <ul>{furs.map((name) => <li key={name}>{t(`${guide}.furs.${name}`)}</li>)}</ul>
    </section>
    <section id="composer" className="heraldry-compose" aria-labelledby="heraldry-compose-title">
      <p className="eyebrow">04 / {t(`${guide}.sectionsLabel`)}</p>
      <h2 id="heraldry-compose-title">{t(`${guide}.composeTitle`)}</h2>
      <p>{t(`${guide}.composeText`)}</p>
      <div className="heraldry-example" role="group" aria-label={t(`${guide}.exampleLabel`)}>
        <div className="heraldry-example-mark" aria-hidden="true"><span>✦</span></div>
        <p><strong>{t(`${guide}.exampleTitle`)}</strong><span>{t(`${guide}.exampleText`)}</span></p>
      </div>
      <p className="small-note">{t(`${guide}.scopeNote`)}</p>
      <Link className="history-text-link" to="/rubans">{t(`${guide}.ribbonsLink`)} <span aria-hidden="true">↗</span></Link>
    </section>
    <section id="sources-heraldiques" className="heraldry-sources" aria-labelledby="heraldry-sources-title">
      <p className="eyebrow">05 / {t(`${guide}.sectionsLabel`)}</p>
      <h2 id="heraldry-sources-title">{t(`${guide}.sourcesTitle`)}</h2>
      <p>{t(`${guide}.sourcesIntro`)}</p>
      <ul>
        <li><a href="https://fr.wikipedia.org/w/index.php?title=%C3%89mail_(h%C3%A9raldique)&oldid=207283507" target="_blank" rel="noreferrer">{t(`${guide}.wikipediaSource`)}</a><span>{t(`${guide}.wikipediaDetail`)} <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.fr" target="_blank" rel="noreferrer">CC BY-SA 4.0</a></span></li>
        <li><a href="https://armorialdefrance.fr/fiches_pdf/CIRCULAIRE%20_12-07-2001.pdf" target="_blank" rel="noreferrer">{t(`${guide}.ministrySource`)}</a><span>{t(`${guide}.ministryDetail`)}</span></li>
      </ul>
    </section>
  </div>
}
