import type { CatalogueItem } from "@/types/Catalogue"

export type ColorGroup = "sciences" | "lettres" | "commerce" | "technique"

export const colorGroupItemIds: Record<ColorGroup, readonly string[]> = {
  sciences: ["embleme-sciences"],
  lettres: ["embleme-lettres", "embleme-langues", "embleme-sciences-sociales"],
  commerce: [
    "embleme-ecoles-de-commerce-gestion-communication-journalisme",
    "embleme-sciences-economiques",
    "embleme-gestion",
    "embleme-iae",
    "embleme-administration-economique-et-sociale-aes",
    "embleme-communication",
  ],
  technique: [
    "embleme-ecoles-d-ingenieurs",
    "embleme-but",
    "embleme-dut",
    "embleme-bts",
    "embleme-bachelor",
    "embleme-classes-preparatoires",
    "embleme-iup",
  ],
}

export function selectColorGroup(items: readonly CatalogueItem[], group: ColorGroup): CatalogueItem[] {
  const itemsById = new Map(items.map((item) => [item.id, item]))
  return colorGroupItemIds[group].flatMap((id) => {
    const item = itemsById.get(id)
    return item ? [item] : []
  })
}
