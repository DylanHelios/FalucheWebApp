import type { FalucheKind } from "@/types/Guide"

// Code national de la Faluche, 137e anniversaire (2025), art. XI, pp. 10–11.
// The source distinguishes these types by construction or velvet layout, not stitching.
export const falucheTypeSource = { document: "Code national de la Faluche", edition: "137e anniversaire (2025)", article: "XI", pages: "10–11" } as const

type GuideSection = { id: string; points?: string[] }
type GuideEntry = { focus: "circulaire" | "velours" | "passants" | "creves"; sections: GuideSection[]; related: FalucheKind }

export const falucheGuide: Record<FalucheKind, GuideEntry> = {
  lilloise: { focus: "circulaire", related: "tourangelle", sections: [{ id: "construction" }, { id: "recognition" }] },
  montpellieraines: { focus: "creves", related: "marseillaise", sections: [
    { id: "construction" }, { id: "colors", points: ["medicine", "pharmacy", "dentistry", "paramedical"] },
    { id: "history" }, { id: "legends", points: ["ambush", "blood", "cross"] },
  ] },
  perpignanaise: { focus: "passants", related: "alsacienne", sections: [{ id: "construction" }, { id: "scope" }] },
  tourangelle: { focus: "circulaire", related: "lilloise", sections: [{ id: "construction" }, { id: "wearers" }] },
  marseillaise: { focus: "velours", related: "montpellieraines", sections: [{ id: "construction" }, { id: "scope" }] },
  alsacienne: { focus: "passants", related: "perpignanaise", sections: [
    { id: "construction" }, { id: "stories", points: ["bock", "grapes", "regions", "prison"] },
  ] },
}
