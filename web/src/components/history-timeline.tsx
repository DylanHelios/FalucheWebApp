import { useEffect, useState, type CSSProperties } from "react"
import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"

export type HistoryTimelineItem = {
  id: string
  year: number
  date: string
  title: string
  text: string
  source: string
  sourceUrl?: string
  secondarySource?: { label: string; url?: string }
  level?: "learn" | "optional"
  to?: string
}

export function HistoryTimeline({ items, journey = false }: { items: HistoryTimelineItem[]; journey?: boolean }) {
  const { t } = useTranslation()
  const [activeId, setActiveId] = useState(items[0]?.id)

  useEffect(() => {
    if (!journey || typeof IntersectionObserver === "undefined") return
    const sections = items.map((item) => document.getElementById(item.id)).filter((node): node is HTMLElement => Boolean(node))
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
      if (visible[0]) setActiveId(visible[0].target.id)
    }, { rootMargin: "-18% 0px -54% 0px", threshold: 0 })
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [items, journey])

  const activeIndex = Math.max(0, items.findIndex((item) => item.id === activeId))
  return <div className={journey ? "history-journey" : undefined}>
    {journey && <nav className="history-journey-rail" aria-label={t("history.journey.jumpLabel")} style={{ "--journey-progress": `${((activeIndex + 1) / items.length) * 100}%` } as CSSProperties}>
      <p className="eyebrow">{t("history.journey.yourPath")}</p>
      <div className="history-journey-progress" aria-hidden="true"><span /></div>
      <ol>{items.map((item) => <li key={item.id}>
        <a href={`#${item.id}`} aria-label={`${item.date} — ${item.title}`} aria-current={item.id === activeId ? "location" : undefined}>
          <span className="history-rail-year">{item.year}</span><span className="history-rail-date">{item.date}</span><span className="history-rail-title">{item.title}</span>
        </a>
      </li>)}</ol>
    </nav>}
    <ol className={journey ? "history-timeline history-timeline-journey" : "history-timeline"}>
    {items.map((item) => <li className="history-timeline-entry" id={journey ? item.id : undefined} data-active={journey && item.id === activeId ? "true" : undefined} key={item.id}>
      <time className="history-timeline-year" dateTime={String(item.year)}>{item.date}</time>
      <div className="history-timeline-copy">
        {journey && item.level && <p className={`history-level history-level-${item.level}`}>{t(`history.journey.${item.level}`)}</p>}
        <h3>{item.title}</h3>
        <p>{item.text}</p>
        <p className="history-source">{t(item.secondarySource ? "history.journey.sources" : "history.journey.source")} : {item.sourceUrl
          ? <a href={item.sourceUrl} target="_blank" rel="noreferrer">{item.source}</a>
          : item.source}{item.secondarySource && <> ; {item.secondarySource.url
            ? <a href={item.secondarySource.url} target="_blank" rel="noreferrer">{item.secondarySource.label}</a>
            : item.secondarySource.label}</>}</p>
        {item.to && <Link className="history-text-link" to={item.to}>{t("history.journey.readChapter")} <span aria-hidden="true">↗</span></Link>}
      </div>
    </li>)}
    </ol>
  </div>
}

export function HistoryResearchPage({ title, intro, events, image, next }: {
  title: string
  intro: string
  events: HistoryTimelineItem[]
  image?: { src: string; alt: string; caption: string; credit: string; href: string }
  next?: { to: string; label: string }[]
}) {
  const { t } = useTranslation()
  return <div className="page-container article-page history-reading-page history-research-page">
    <header className="page-header"><p className="eyebrow">{t("nav.history")}</p><h1>{title}</h1><p className="page-intro">{intro}</p></header>
    {image && <figure className="article-figure article-figure-wide">
      <img src={image.src} alt={image.alt} loading="lazy" decoding="async" />
      <figcaption>{image.caption} <span>{t("history.imageCredit")} <a href={image.href} target="_blank" rel="noreferrer">{image.credit}</a></span></figcaption>
    </figure>}
    <HistoryTimeline items={events} />
    {next && <nav className="history-reading-links" aria-label={t("history.journey.continue")}>{next.map((item) => <Link key={item.to} to={item.to}>{item.label} <span aria-hidden="true">↗</span></Link>)}</nav>}
  </div>
}
