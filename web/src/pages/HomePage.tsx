import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { SourceBadge } from "@/components/catalogue"
import { Button } from "@/components/ui/button"
import { national } from "@/data/national-source"
import { chapterNavItems } from "@/site-map"

export default function HomePage() {
  const { t } = useTranslation()
  return <div className="page-container home-page">
    <section className="home-book-stage" aria-labelledby="home-title">
      <div className="home-book">
        <div className="home-book-page home-book-title-page">
          <p className="eyebrow">{t("home.eyebrow")}</p>
          <div className="home-book-title-copy">
            <span className="home-book-ornament" aria-hidden="true">✦</span>
            <h1 id="home-title">{t("home.title")}</h1>
            <p>{t("home.intro")}</p>
          </div>
          <div className="home-book-imprint" aria-hidden="true"><span>1888</span></div>
          <Button asChild size="lg" className="home-book-cta"><Link to="/histoire">{t("home.explore")}</Link></Button>
          <span className="home-book-folio" aria-hidden="true">01</span>
        </div>
        <div className="home-book-page home-book-contents-page">
          <nav className="home-navigation" aria-labelledby="home-navigation-title">
            <p className="home-book-chapter-label">{t("home.contentsLabel")}</p>
            <h2 id="home-navigation-title">{t("home.navigationTitle")}</h2>
            <ol className="home-book-chapters">
              {chapterNavItems.map((item, index) => <li key={item.path}>
                <Link to={item.path} className="home-book-chapter-link">
                  <span className="home-book-chapter-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                  <span className="home-book-chapter-name">{t(item.key)}</span>
                  <span className="home-book-chapter-leader" aria-hidden="true" />
                  <span className="home-book-chapter-arrow" aria-hidden="true">↗</span>
                </Link>
              </li>)}
            </ol>
          </nav>
          <span className="home-book-folio" aria-hidden="true">02</span>
        </div>
      </div>
    </section>
    <div className="home-origin"><p>{t("home.originText")}</p><SourceBadge source={national("I")} /></div>
    <p className="small-note">{t("home.archiveNote")}</p>
  </div>
}
