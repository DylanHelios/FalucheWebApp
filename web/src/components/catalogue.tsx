import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { ArrowRight, BookOpen } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { ImageWithFallback } from "@/components/image-with-fallback"
import { sourceLabels, sourceReferenceKey } from "@/components/source-labels"
import type { CatalogueItem, SourceRef } from "@/types/Catalogue"

const COLORS: Record<string, string> = {
  Violet: "#8140a8", Purple: "#8140a8", Blanc: "#fff", White: "#fff",
  Rose: "#ed8aaf", Pink: "#ed8aaf", Rouge: "#bb3147", Red: "#bb3147",
  "Bleu roy": "#3158a6", "Royal blue": "#3158a6", Vert: "#397d59", Green: "#397d59",
  Marron: "#78563e", Brown: "#78563e", Fuchsia: "#bc347c",
  Bordeaux: "#71293a", Burgundy: "#71293a", "Vert clair": "#9cbe7b", "Light green": "#9cbe7b",
  Bleu: "#4781b0", Blue: "#4781b0", Noir: "#252129", Black: "#252129",
  "Vert foncé": "#235d41", "Dark green": "#235d41", Jaune: "#e8c853", Yellow: "#e8c853",
  Gris: "#9c9ba0", Grey: "#9c9ba0", Argenté: "#c7c8c9", Silver: "#c7c8c9",
  Saumon: "#df927e", Salmon: "#df927e", Orange: "#db9049",
}

const FALSE_INSIGNIA_IDS = new Set([
  "insigne-autodecerne-bacchus-troue",
  "insigne-autodecerne-chameau-a-l-endroit",
  "insigne-autodecerne-chameau-a-l-envers",
])

export function PageHeader({ eyebrow, title, intro }: { eyebrow?: string; title: string; intro?: string }) {
  return <header className="page-header">
    {eyebrow && <p className="eyebrow">{eyebrow}</p>}
    <h1>{title}</h1>
    {intro && <p className="page-intro">{intro}</p>}
  </header>
}

export function SourceBadge({ source }: { source: SourceRef }) {
  const { t, i18n } = useTranslation()
  const labels = sourceLabels(source, i18n.language)
  return <div className="source-line"><BookOpen size={14} aria-hidden="true" />
    <span>{labels.document} · {labels.edition}{labels.article ? ` · ${t(sourceReferenceKey(source))} ${labels.article}` : ""}{source.page ? ` · p. ${source.page}` : ""}
    </span>
    {source.scope === "dijon" && source.articleOriginal && source.articleOriginal !== labels.article && <details className="source-original"><summary>{t("common.originalReference")}</summary>{source.articleOriginal}</details>}
    {source.scope === "dijon" && <Badge variant="outline">Dijon</Badge>}
    {source.status !== "current" && source.status !== "local" && <Badge variant="secondary">{t(`status.${source.status}`)}</Badge>}
  </div>
}

export function ColorSwatch({ colors }: { colors: string[] }) {
  if (!colors.length) return null
  const known = colors.every((color) => COLORS[color])
  return <div className="color-line">
    {known && <span className="ribbon-swatch" aria-hidden="true" style={{ background: colors.length === 1 ? COLORS[colors[0]] : `linear-gradient(90deg, ${colors.map((color, i) => `${COLORS[color]} ${i * 100 / colors.length}% ${(i + 1) * 100 / colors.length}%`).join(", ")})` }} />}
    <span>{colors.join(" · ")}</span>
  </div>
}

export function CatalogCard({ item }: { item: CatalogueItem }) {
  const { t } = useTranslation()
  return <Card className="catalog-card">
    <CardContent className="catalog-card-content">
      <div className="catalog-image">
        <ImageWithFallback url={item.imageUrl} lazy />
      </div>
      <div className="catalog-copy">
        <p className="eyebrow">{item.discipline ?? t(`categories.${item.category}`)}</p>
        {item.material && ["satin", "velours", "variable"].includes(item.material) && <Badge variant="outline">
          {t("common.material")}: {t(`materials.${item.material}`)}
        </Badge>}
        <h2>{item.name}</h2>
        {item.meaning && <p>{item.meaning}</p>}
        <ColorSwatch colors={item.colors ?? []} />
        {item.placement && <p className="small-note"><strong>{t("common.placement")}:</strong> {item.placement}</p>}
        {item.award && <p className="small-note"><strong>{t("common.award")}:</strong> {item.award}</p>}
        {item.iconography && <aside className="catalog-iconography">
          <p><strong>{t(FALSE_INSIGNIA_IDS.has(item.id) ? "common.falseInsignia" : "common.iconography")}:</strong> {item.iconography}</p>
        </aside>}
        {item.source.status !== "current" && item.source.status !== "local" && <Badge variant="secondary">{t(`status.${item.source.status}`)}</Badge>}
      </div>
    </CardContent>
  </Card>
}

export function CatalogSearch({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder?: string }) {
  const { t } = useTranslation()
  return <div className="search-field"><label htmlFor="catalog-search">{t("common.search")}</label><Input id="catalog-search" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder ?? t("common.searchPlaceholder")} /></div>
}

export function RouteCard({ to, title, description }: { to: string; title: string; description?: string }) {
  return <Link className="route-card" to={to}>
    <span><strong>{title}</strong>{description && <small>{description}</small>}</span>
    <ArrowRight aria-hidden="true" size={20} />
  </Link>
}

export function EmptyState({ empty }: { empty: boolean }) {
  const { t } = useTranslation()
  if (empty) return <div className="state-panel">{t("NoData.description")}</div>
  return null
}
