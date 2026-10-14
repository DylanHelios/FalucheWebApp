import type { SourceRef } from "@/types/Catalogue"

export type HistoryEventKind = "reunification" | "centenary" | "states-general" | "convention" | "congress"

export type NationalHistoryEvent = {
  year: number
  kind: HistoryEventKind
  sourcePage: 2 | 3 | 4
}

const source = (page: 2 | 3 | 4): SourceRef => ({
  document: "Code national de la Faluche",
  edition: "137e anniversaire (2025)",
  page,
  scope: "national",
  status: "current",
})

export const historyEventSources = {
  preface: source(4),
  meetingsPage2: source(2),
  meetingsPage3: source(3),
}

export const nationalHistoryEvents: NationalHistoryEvent[] = [
  { year: 1986, kind: "reunification", sourcePage: 4 },
  { year: 1988, kind: "centenary", sourcePage: 2 },
  { year: 1989, kind: "states-general", sourcePage: 2 },
  { year: 1990, kind: "convention", sourcePage: 2 },
  { year: 1991, kind: "congress", sourcePage: 2 },
  { year: 1992, kind: "congress", sourcePage: 2 },
  { year: 1993, kind: "congress", sourcePage: 2 },
  { year: 1994, kind: "congress", sourcePage: 2 },
  { year: 1995, kind: "congress", sourcePage: 2 },
  { year: 1996, kind: "congress", sourcePage: 2 },
  { year: 1997, kind: "congress", sourcePage: 2 },
  { year: 1998, kind: "congress", sourcePage: 2 },
  { year: 1999, kind: "congress", sourcePage: 2 },
  { year: 2000, kind: "congress", sourcePage: 2 },
  { year: 2001, kind: "congress", sourcePage: 2 },
  { year: 2002, kind: "congress", sourcePage: 2 },
  { year: 2003, kind: "congress", sourcePage: 2 },
  { year: 2004, kind: "congress", sourcePage: 2 },
  { year: 2005, kind: "congress", sourcePage: 2 },
  { year: 2006, kind: "congress", sourcePage: 2 },
  { year: 2007, kind: "congress", sourcePage: 2 },
  { year: 2008, kind: "congress", sourcePage: 2 },
  { year: 2009, kind: "congress", sourcePage: 2 },
  { year: 2010, kind: "congress", sourcePage: 2 },
  { year: 2011, kind: "congress", sourcePage: 2 },
  { year: 2012, kind: "congress", sourcePage: 2 },
  { year: 2013, kind: "congress", sourcePage: 2 },
  { year: 2014, kind: "congress", sourcePage: 2 },
  { year: 2015, kind: "congress", sourcePage: 2 },
  { year: 2016, kind: "congress", sourcePage: 2 },
  { year: 2017, kind: "congress", sourcePage: 2 },
  { year: 2018, kind: "congress", sourcePage: 3 },
  { year: 2019, kind: "congress", sourcePage: 3 },
  { year: 2020, kind: "congress", sourcePage: 3 },
  { year: 2021, kind: "congress", sourcePage: 3 },
  { year: 2022, kind: "congress", sourcePage: 3 },
  { year: 2023, kind: "congress", sourcePage: 3 },
  { year: 2024, kind: "congress", sourcePage: 3 },
  { year: 2025, kind: "congress", sourcePage: 3 },
]

export function historyEventTitleKey(kind: HistoryEventKind): string {
  return `history.timeline.titles.${kind}`
}
