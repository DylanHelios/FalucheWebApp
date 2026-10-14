export const INSIGNE_CATEGORIES = ["autodecerne", "circulaire", "gm", "partenaire", "elu", "region", "potager", "historique"] as const
export type InsigneCategory = (typeof INSIGNE_CATEGORIES)[number]

export const EMBLEME_CATEGORIES = ["satin", "velours", "variable"] as const
export type EmblemeCategory = (typeof EMBLEME_CATEGORIES)[number]
export type CatalogueCategory = InsigneCategory | EmblemeCategory

export type CatalogueRequest =
  | { kind: "insignes"; category?: InsigneCategory }
  | { kind: "emblemes"; category?: EmblemeCategory }

export type SourceRef = {
  document: string
  edition: string
  article?: string | null
  articleOriginal?: string | null
  page?: number | null
  scope: "national" | "dijon"
  status: "current" | "local" | "official" | "unofficial" | "review" | "inactive" | "conflict" | "historical"
}

export type CatalogueItem = {
  id: string
  name: string
  meaning?: string | null
  category: CatalogueCategory
  discipline?: string | null
  material?: string | null
  colors: string[]
  placement?: string | null
  award?: string | null
  iconography?: string | null
  iconographySource?: string | null
  imageUrl?: string | null
  source: SourceRef
}

export type DijonRule = {
  id: string
  number: number
  group: string
  text: string
  source: SourceRef
}
