export type TransmissionMilestone = {
  year: number
  date: string
  titleKey: string
  textKey: string
}

export const transmissionHistorySource = "Transmission falucharde, p. 20"

// Dates and historical descriptions transcribed from the image/table on printed
// page 20. This is an editorial source, not a source for current national rules.
export const transmissionHistory: TransmissionMilestone[] = [
  { year: 1888, date: "12 juin 1888", titleKey: "history.timeline.transmission.bologna.title", textKey: "history.timeline.transmission.bologna.text" },
  { year: 1909, date: "1909", titleKey: "history.timeline.transmission.alsace.title", textKey: "history.timeline.transmission.alsace.text" },
  { year: 1939, date: "1939–1945", titleKey: "history.timeline.transmission.war.title", textKey: "history.timeline.transmission.war.text" },
  { year: 1940, date: "1940", titleKey: "history.timeline.transmission.demonstration.title", textKey: "history.timeline.transmission.demonstration.text" },
  { year: 1968, date: "1968", titleKey: "history.timeline.transmission.may68.title", textKey: "history.timeline.transmission.may68.text" },
  { year: 1968, date: "1968", titleKey: "history.timeline.transmission.safety.title", textKey: "history.timeline.transmission.safety.text" },
  { year: 1976, date: "1976", titleKey: "history.timeline.transmission.codes.title", textKey: "history.timeline.transmission.codes.text" },
  { year: 1986, date: "1986", titleKey: "history.timeline.transmission.nationalCode.title", textKey: "history.timeline.transmission.nationalCode.text" },
  { year: 1988, date: "1988", titleKey: "history.timeline.transmission.reims.title", textKey: "history.timeline.transmission.reims.text" },
  { year: 1989, date: "1989", titleKey: "history.timeline.transmission.dijon.title", textKey: "history.timeline.transmission.dijon.text" },
]
