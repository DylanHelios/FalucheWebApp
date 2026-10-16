import catalogueSeed from "../../../Database/seed/catalog.json"
import dijonSeed from "../../../Database/seed/dijon.json"
import { EMBLEME_CATEGORIES, INSIGNE_CATEGORIES, type CatalogueCategory, type CatalogueItem, type CatalogueRequest, type DijonRule, type EmblemeCategory, type InsigneCategory, type SourceRef } from "@/types/Catalogue"

const images = import.meta.glob("../../../Database/images/**/*", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>

type Language = "fr" | "en"
export type DijonRequest = { kind: "dijon" }
export type LocalCatalogueRequest = CatalogueRequest | DijonRequest
type CatalogueRow = (typeof catalogueSeed)[number]
type DijonRow = (typeof dijonSeed)[number]
const catalogueRows = catalogueSeed
const dijonRows = dijonSeed

function hasCatalogueCategory(row: CatalogueRow): row is CatalogueRow & { category: CatalogueCategory } {
  return row.kind === "insigne"
    ? INSIGNE_CATEGORIES.includes(row.category as InsigneCategory)
    : row.kind === "embleme" && EMBLEME_CATEGORIES.includes(row.category as EmblemeCategory)
}

function source(row: CatalogueRow | DijonRow, lang: Language): SourceRef {
  const dijon = "source_article_fr" in row
  return {
    document: row.source_document,
    edition: row.source_edition,
    article: dijon ? row[`source_article_${lang}`] : row.source_article,
    articleOriginal: dijon ? row.source_article_fr : undefined,
    page: "source_page" in row ? row.source_page : undefined,
    scope: row.source_scope as SourceRef["scope"],
    status: row.source_status as SourceRef["status"],
  }
}

function staticImageUrl(imagePath: string | null) {
  if (!imagePath) return null
  const key = `../../../Database/images/${imagePath}`
  return images[key] ?? null
}

export function getLocalCatalogue(request: DijonRequest, lang: Language): DijonRule[]
export function getLocalCatalogue(request: CatalogueRequest, lang: Language): CatalogueItem[]
export function getLocalCatalogue(request: LocalCatalogueRequest, lang: Language): CatalogueItem[] | DijonRule[]
export function getLocalCatalogue(request: LocalCatalogueRequest, lang: Language): CatalogueItem[] | DijonRule[] {
  if (request.kind === "dijon") {
    return dijonRows.map((row) => ({
      id: row.id,
      number: row.number,
      group: row[`group_${lang}`],
      text: row[`text_${lang}`],
      source: source(row, lang),
    }))
  }

  const kind = request.kind === "emblemes" ? "embleme" : "insigne"
  return catalogueRows
    .filter(hasCatalogueCategory)
    .filter((row) => row.kind === kind && (!request.category || row.category === request.category))
    .map((row): CatalogueItem => ({
      id: row.id,
      name: row[`name_${lang}`],
      meaning: row[`meaning_${lang}`],
      category: row.category,
      discipline: row.kind === "embleme" ? row[`discipline_${lang}`] : null,
      material: row.kind === "embleme" ? row.material : null,
      colors: row.kind === "embleme" ? row[`colors_${lang}`] ?? [] : [],
      placement: row[`placement_${lang}`],
      award: row[`award_${lang}`],
      iconography: row[`iconography_${lang}`],
      iconographySource: row.iconography_source,
      imageUrl: staticImageUrl(row.image_path),
      source: source(row, lang),
    }))
}
