import { useTranslation } from "react-i18next"
import { getLocalCatalogue, type DijonRequest, type LocalCatalogueRequest } from "@/data/local-catalogue"
import type { CatalogueItem, CatalogueRequest, DijonRule } from "@/types/Catalogue"

type CatalogueResult<T> = { items: T[] }

/** Catalogues come from the checked-in JSON seed; rendering never calls an API. */
export function useCatalogue(request: DijonRequest): CatalogueResult<DijonRule>
export function useCatalogue(request: CatalogueRequest): CatalogueResult<CatalogueItem>
export function useCatalogue(request: LocalCatalogueRequest): CatalogueResult<CatalogueItem | DijonRule> {
  const { i18n } = useTranslation()
  const lang = i18n.language.startsWith("en") ? "en" : "fr"
  const items = getLocalCatalogue(request, lang)

  return { items }
}
