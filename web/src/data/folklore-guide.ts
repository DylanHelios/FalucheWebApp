import type { FolkloreKind } from "@/types/Guide"

export type FolkloreSource = { title: string; url: string }
export type FolkloreEntry = {
  group: "france" | "europe"
  focus: string
  image: string
  imageOrigin: "booklet" | "diagram"
  sections: { id: string; points?: string[] }[]
  localPages: string
  sources: FolkloreSource[]
  related?: { path: string; titleKey: string }
}

// Local overview: Code de la faluche Sciences Dijon 27_04_2024.pdf,
// « XV. Autres folklores », printed pp. 54–59; edition/date not established.
// Specific claims are checked against the primary sources linked per entry.
export const folkloreGuide: Record<FolkloreKind, FolkloreEntry> = {
  bitard: {
    group: "france", focus: "Poitiers", image: "/folklore/bitard-poitiers.jpg", imageOrigin: "booklet", localPages: "53–54",
    sections: [{ id: "origins" }, { id: "week" }, { id: "roles", points: ["novice", "dignitaries", "council"] }, { id: "dress" }],
    sources: [
      { title: "Gaudeamus Igitur, numéro consacré à l’Ordre du Vénéré Bitard (2008)", url: "https://faluche.info/wp-content/uploads/2020/01/2008-Bitardbourg-bitards-poitiers-1.pdf" },
      { title: "Manuel Ségura — La Faluche, une forme de sociabilité estudiantine (1994)", url: "https://faluche.info/wp-content/uploads/2012/12/maitrise-histoire-faluche-sociabilite-etudiante.pdf" },
    ],
    related: { path: "/faluches/tourangelle", titleKey: "nav.tourangelle" },
  },
  basochards: {
    group: "france", focus: "Basoche", image: "/folklore/basoche-illustration.svg", imageOrigin: "diagram", localPages: "54",
    sections: [{ id: "roots" }, { id: "today" }, { id: "scope" }],
    sources: [{ title: "Université de Rouen Normandie — La Basoche", url: "https://droit-eco-gestion.univ-rouen.fr/la-basoche-514968.kjsp" }],
  },
  gadzarts: {
    group: "france", focus: "Biaude", image: "/folklore/gadzarts-biaudes.png", imageOrigin: "booklet", localPages: "55",
    sections: [{ id: "community" }, { id: "dress" }, { id: "campuses" }],
    sources: [{ title: "Société des ingénieurs Arts & Métiers — Baptêmes 2019", url: "https://am.arts-et-metiers.asso.fr/gabarits/imprimerArticle/id_article/1293" }],
  },
  blouse: {
    group: "france", focus: "Blouse", image: "/folklore/blouse-troyenne-schema.svg", imageOrigin: "diagram", localPages: "55–56",
    sections: [{ id: "origin" }, { id: "layout", points: ["chest", "pockets", "sleeves", "back"] }, { id: "scope" }],
    sources: [],
  },
  germany: {
    group: "europe", focus: "Mütze", image: "/folklore/etudiants-allemagne.jpg", imageOrigin: "booklet", localPages: "57",
    sections: [{ id: "groups" }, { id: "dress" }, { id: "mensur" }],
    sources: [{ title: "Universitätsarchiv Heidelberg — Studentenverbindungen und Mensur", url: "https://archiv.ub.uni-heidelberg.de/volltextserver/23662/1/StudHaus.pdf" }],
  },
  italy: {
    group: "europe", focus: "Feluca", image: "/folklore/feluca-italie.jpg", imageOrigin: "booklet", localPages: "58",
    sections: [{ id: "goliardia" }, { id: "feluca" }, { id: "scope" }],
    sources: [{ title: "Università di Bologna — Fondo fotografico Goliardia", url: "https://archiviostorico.unibo.it/it/archivio-fotografico/altre-collezioni-e-fondi/goliardia" }],
  },
  belgium: {
    group: "europe", focus: "Penne / calotte", image: "/folklore/calotte-belgique.jpg", imageOrigin: "booklet", localPages: "59",
    sections: [{ id: "penne" }, { id: "calotte" }, { id: "scope" }],
    sources: [
      { title: "Université libre de Bruxelles — Cercles étudiants et folklore", url: "https://www.ulb.be/fr/l-universite/folklore-et-cercles-etudiants" },
      { title: "UCLouvain — La calotte", url: "https://uclouvain.be/fr/culture/la-calotte" },
    ],
  },
  spainPortugal: {
    group: "europe", focus: "Tuna", image: "/folklore/tuna-iberique.jpg", imageOrigin: "booklet", localPages: "59",
    sections: [{ id: "music" }, { id: "spain" }, { id: "portugal" }],
    sources: [
      { title: "Tuna Universitaria de Salamanca — Historia", url: "https://diarium.usal.es/tuna/historia-de-la-tuna-universitaria-de-salamanca/" },
      { title: "Universidade de Coimbra — Tuna Académica da UC", url: "https://www.uc.pt/site/assets/files/1114390/rl_11.pdf" },
    ],
  },
  poland: {
    group: "europe", focus: "Czapka", image: "/folklore/czapka-pologne.jpg", imageOrigin: "booklet", localPages: "59",
    sections: [{ id: "cap" }, { id: "colors" }, { id: "today" }],
    sources: [{ title: "Muzeum SGGW — Czapka studencka SGGW", url: "https://muzeum.sggw.edu.pl/czapka-studencka-sggw/" }],
  },
}
