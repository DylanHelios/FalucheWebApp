// Chapter XII, p. 46, of the Sciences Dijon booklet lists 26 dated markers and
// two broader periods. Pages 47–48 expand several of them. The cover reads 2023;
// the filename is dated 27_04_2024. These are historical claims from a local
// compilation, not rules of the national code.
export const dijonHistorySource = "Code de la Faluche 2023, Sciences Dijon (fichier du 27/04/2024), chap. XII, p. 46–48"

export type DijonHistoryPoint = {
  id: string
  year: number
  date: string
  context?: { label: string; url: string }
  to?: string
}

export const dijonHistoryPoints: DijonHistoryPoint[] = [
  { id: "bull-1336", year: 1336, date: "1336" },
  { id: "rabelais-1483", year: 1483, date: "1483", to: "/histoire/rabelais" },
  { id: "rabelais-1537", year: 1537, date: "1537", context: { label: "Université de Montpellier", url: "https://facmedecine.umontpellier.fr/wp-content/uploads/2023/05/eRabelais-mai23-7.pdf" }, to: "/histoire/rabelais" },
  { id: "robes-1804", year: 1804, date: "1804" },
  { id: "association-1884", year: 1884, date: "1884" },
  { id: "bologna-1888", year: 1888, date: "1888", context: { label: "Comune di Bologna", url: "https://nonocentenario.comune.bologna.it/ottocentenario-delluniversita-12-giugno-1888/" }, to: "/histoire/bologne-1888" },
  { id: "song-1889", year: 1889, date: "1889" },
  { id: "montpellier-1890", year: 1890, date: "1890" },
  { id: "giant-1898", year: 1898, date: "1898" },
  { id: "unagef-1907", year: 1907, date: "1907", context: { label: "Association des anciens de l’UNEF", url: "https://aaunef.fr/4-mai-1907-lille-fondation-de-lunion-nationale-des-associations-des-etudiants-de-france/" } },
  { id: "alsace-1909", year: 1909, date: "1909", to: "/faluches/alsacienne" },
  { id: "strasbourg-1919", year: 1919, date: "1919" },
  { id: "queen-1920", year: 1920, date: "1920" },
  { id: "carnival-1920", year: 1920, date: "1920" },
  { id: "soup-1932", year: 1932, date: "1932" },
  { id: "jubilee-1938", year: 1938, date: "1938" },
  { id: "pax-1939", year: 1939, date: "1939" },
  { id: "armistice-1940", year: 1940, date: "1940", context: { label: "Chemins de mémoire", url: "https://archives.defense.gouv.fr/portail/dossiers/dossiers-2020/comme-en-40/webserie/les-episodes/episode-9-11-novembre-1940-la-jeunesse-de-france-resiste.html" } },
  { id: "occupation-1941", year: 1941, date: "1941" },
  { id: "apolitical-1968", year: 1968, date: "1968" },
  { id: "security-1968", year: 1968, date: "1968" },
  { id: "lille-1976", year: 1976, date: "1976" },
  { id: "code-1986", year: 1986, date: "1986" },
  { id: "reims-1988", year: 1988, date: "1988" },
  { id: "dijon-1989", year: 1989, date: "1989" },
  { id: "onzain-2006", year: 2006, date: "2006" },
]

export const dijonHistoryPeriods: DijonHistoryPoint[] = [
  { id: "goliardia-1888-1914", year: 1888, date: "1888–1914", to: "/histoire/bologne-1888" },
  { id: "sonno-1960-1980", year: 1960, date: "1960–1980" },
]
