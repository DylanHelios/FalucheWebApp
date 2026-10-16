export type HistoryJourneyStop = {
  id: string
  year: number
  dateKey: string
  titleKey: string
  textKey: string
  source: string
  sourceUrl?: string
  secondarySource?: { label: string; url?: string }
  to: string
  level: "learn" | "optional"
}

// This is an editorial reading path through already documented events. "Learn"
// does not denote a requirement of the national code or of any local tradition.
export const historyJourney: HistoryJourneyStop[] = [
  { id: "bologne", year: 1888, dateKey: "history.research.bologna.date", titleKey: "history.research.bologna.title", textKey: "history.research.bologna.text", source: "Code national de la Faluche, 137e anniversaire (2025), art. I", secondarySource: { label: "Université de Montpellier, eRabelais (mai 2023)", url: "https://facmedecine.umontpellier.fr/wp-content/uploads/2023/05/eRabelais-mai23-7.pdf" }, to: "/histoire/bologne-1888", level: "learn" },
  { id: "paris", year: 1888, dateKey: "history.officializationDate", titleKey: "history.officializationHeading", textKey: "history.officializationText", source: "Code national de la Faluche, 137e anniversaire (2025), art. I", to: "/histoire/origines", level: "learn" },
  { id: "montpellier", year: 1890, dateKey: "history.research.montpellier.date", titleKey: "history.research.montpellier.title", textKey: "history.research.montpellier.text", source: "Anthony Canonne, thèse, Université de Lille (2016), p. 55", sourceUrl: "https://faluche.info/wp-content/uploads/2020/01/these-pour-diplome-pharmacie.pdf", to: "/histoire/bologne-1888", level: "learn" },
  { id: "image-1896", year: 1896, dateKey: "history.research.micareme.date", titleKey: "history.research.micareme.title", textKey: "history.research.micareme.text", source: "Paul Merwart, Au Quartier Latin, Mi-Carême 1896, Wikimedia Commons (domaine public)", sourceUrl: "https://commons.wikimedia.org/wiki/File:Au_Quartier_Latin_Mi-Car%C3%AAme_1896.jpg", to: "/histoire/bologne-1888", level: "optional" },
  { id: "alsace", year: 1909, dateKey: "history.research.alsace.date", titleKey: "history.research.alsace.title", textKey: "history.research.alsace.text", source: "Anthony Canonne, thèse, Université de Lille (2016), p. 55", sourceUrl: "https://faluche.info/wp-content/uploads/2020/01/these-pour-diplome-pharmacie.pdf", to: "/faluches/alsacienne", level: "optional" },
  { id: "recul", year: 1968, dateKey: "history.research.retreat.date", titleKey: "history.research.retreat.title", textKey: "history.research.retreat.text", source: "Guy Daniel, La faluche : histoire, décryptage et analyse, thèse de médecine, Lille (1990)", sourceUrl: "https://faluche.info/?p=96", to: "/histoire/recul-et-renouveau", level: "learn" },
  { id: "lille", year: 1976, dateKey: "history.journey.date1976", titleKey: "history.timeline.transmission.codes.title", textKey: "history.timeline.transmission.codes.text", source: "Transmission falucharde, p. 20 (édition non établie)", to: "/histoire/evolution", level: "optional" },
  { id: "reims-1986", year: 1986, dateKey: "history.research.reunification.date", titleKey: "history.research.reunification.title", textKey: "history.research.reunification.text", source: "Code national de la Faluche, 137e anniversaire (2025), préambule, p. 4", to: "/histoire/recul-et-renouveau", level: "learn" },
  { id: "centenaire", year: 1988, dateKey: "history.journey.date1988", titleKey: "history.timeline.transmission.reims.title", textKey: "history.timeline.transmission.reims.text", source: "Transmission falucharde, p. 20 (édition non établie)", to: "/histoire/evolution", level: "optional" },
  { id: "dijon-1989", year: 1989, dateKey: "history.journey.date1989", titleKey: "history.timeline.transmission.dijon.title", textKey: "history.timeline.transmission.dijon.text", source: "Transmission falucharde, p. 20 (édition non établie)", to: "/histoire/evolution", level: "optional" },
  { id: "these-1990", year: 1990, dateKey: "history.research.daniel.date", titleKey: "history.research.daniel.title", textKey: "history.research.daniel.text", source: "Guy Daniel, La faluche : histoire, décryptage et analyse, thèse de médecine, Lille (1990)", sourceUrl: "https://faluche.info/?p=96", to: "/histoire/recul-et-renouveau", level: "optional" },
]
