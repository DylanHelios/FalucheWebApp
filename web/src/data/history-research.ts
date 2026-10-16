export type ResearchMilestone = {
  year: number
  dateKey: string
  titleKey: string
  textKey: string
  sourceLabel: string
  sourceUrl: string
  secondarySource?: { label: string; url?: string }
}

export const historyResearchSources = {
  montpellier: "https://facmedecine.umontpellier.fr/wp-content/uploads/2023/05/eRabelais-mai23-7.pdf",
  canonneThesis: "https://faluche.info/wp-content/uploads/2020/01/these-pour-diplome-pharmacie.pdf",
  reappearance: "https://www.persee.fr/doc/pharm_0035-2349_1988_num_76_279_3005",
  merwart: "https://commons.wikimedia.org/wiki/File:Au_Quartier_Latin_Mi-Car%C3%AAme_1896.jpg",
  falucheHistoricalStudy: "https://faluche.info/?p=96",
}

export const historyResearchMilestones: ResearchMilestone[] = [
  {
    year: 1888,
    dateKey: "history.research.bologna.date",
    titleKey: "history.research.bologna.title",
    textKey: "history.research.bologna.text",
    sourceLabel: "Code national de la Faluche, 137e anniversaire (2025), article I",
    sourceUrl: "",
    secondarySource: { label: "Université de Montpellier, eRabelais (mai 2023)", url: historyResearchSources.montpellier },
  },
  {
    year: 1890,
    dateKey: "history.research.montpellier.date",
    titleKey: "history.research.montpellier.title",
    textKey: "history.research.montpellier.text",
    sourceLabel: "Thèse d’Anthony Canonne, Université de Lille (2016), p. 55",
    sourceUrl: historyResearchSources.canonneThesis,
  },
  {
    year: 1896,
    dateKey: "history.research.micareme.date",
    titleKey: "history.research.micareme.title",
    textKey: "history.research.micareme.text",
    sourceLabel: "Paul Merwart, couverture de revue étudiante pour la Mi-Carême de 1896, Wikimedia Commons (domaine public)",
    sourceUrl: historyResearchSources.merwart,
  },
  {
    year: 1909,
    dateKey: "history.research.alsace.date",
    titleKey: "history.research.alsace.title",
    textKey: "history.research.alsace.text",
    sourceLabel: "Thèse d’Anthony Canonne, Université de Lille (2016), p. 55",
    sourceUrl: historyResearchSources.canonneThesis,
  },
  {
    year: 1968,
    dateKey: "history.research.retreat.date",
    titleKey: "history.research.retreat.title",
    textKey: "history.research.retreat.text",
    sourceLabel: "Guy Daniel, La faluche : histoire, décryptage et analyse (thèse de doctorat, Lille, 1990)",
    sourceUrl: historyResearchSources.falucheHistoricalStudy,
  },
  {
    year: 1986,
    dateKey: "history.research.reunification.date",
    titleKey: "history.research.reunification.title",
    textKey: "history.research.reunification.text",
    sourceLabel: "Code national de la Faluche, 137e anniversaire (2025), préambule, p. 4",
    sourceUrl: "",
  },
  {
    year: 1988,
    dateKey: "history.research.reappearance.date",
    titleKey: "history.research.reappearance.title",
    textKey: "history.research.reappearance.text",
    sourceLabel: "Georges Dillemann, « Réapparition de la faluche », Revue d’histoire de la pharmacie, 1988",
    sourceUrl: historyResearchSources.reappearance,
  },
  {
    year: 1990,
    dateKey: "history.research.daniel.date",
    titleKey: "history.research.daniel.title",
    textKey: "history.research.daniel.text",
    sourceLabel: "Guy Daniel, La faluche : histoire, décryptage et analyse, thèse de doctorat en médecine, Lille, 1990",
    sourceUrl: historyResearchSources.falucheHistoricalStudy,
  },
]

export const historyResearchTimeline = [...historyResearchMilestones].sort((a, b) => a.year - b.year)
