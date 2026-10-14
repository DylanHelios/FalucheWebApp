import type { SourceRef } from "../types/Catalogue.ts"

// Display translations retain the original reference in the API data.
export function sourceLabels(source: SourceRef, language: string) {
  if (!language.startsWith("en")) return source
  const document = source.document === "Code national de la Faluche" ? "National Code of the Faluche"
    : source.document === "Particularités Dijon" ? "Dijon particularities"
      : source.document === "Code de la faluche Sciences Dijon" ? "Sciences Dijon Faluche code" : source.document
  const edition = source.edition === "Date du fichier : 27/04/2024; édition non établie"
    ? "File date: 27 April 2024; edition not established"
    : source.edition.replace(/(\d+)e anniversaire/g, "$1th anniversary")
  // Local references are already explicitly localized by the API. Only the
  // national article/annex locator still needs display translation here.
  const article = source.scope === "dijon" ? source.article
    : source.article?.replace(/annexe/gi, "annex").replace(/\bet\b/g, "and")
  return { ...source, document, edition, article }
}

export function sourceReferenceKey(source: SourceRef) {
  return source.scope === "dijon" ? "common.reference" : "common.article"
}
