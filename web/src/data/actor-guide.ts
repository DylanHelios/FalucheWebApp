import type { ActorRole } from "@/types/Guide"

type ActorSection = { id: string; points?: number }

/** The sections follow each role's responsibilities rather than a shared glossary template. */
export const actorGuide: Record<ActorRole, ActorSection[]> = {
  sympathisant: [{ id: "meaning" }, { id: "moments" }, { id: "transition" }],
  impetrant: [{ id: "meaning" }, { id: "learning" }, { id: "support" }, { id: "baptism" }],
  faluchard: [{ id: "meaning" }, { id: "faluche" }, { id: "conduct" }, { id: "transmission" }],
  pm: [{ id: "commitment", points: 2 }, { id: "before", points: 3 }, { id: "songs", points: 2 }, { id: "during", points: 3 }, { id: "after", points: 3 }, { id: "sewing", points: 2 }, { id: "lasting", points: 3 }],
  gc: [{ id: "history", points: 3 }, { id: "purpose" }, { id: "appointment", points: 3 }, { id: "missions", points: 8 }, { id: "cross" }, { id: "mandate" }],
  gm: [{ id: "history", points: 3 }, { id: "purpose" }, { id: "election", points: 3 }, { id: "baptisms", points: 3 }, { id: "traditions", points: 3 }, { id: "national", points: 3 }, { id: "decisions", points: 3 }, { id: "cross" }, { id: "mandate", points: 2 }],
  "honoris-causa": [{ id: "meaning" }, { id: "history", points: 3 }, { id: "recognition", points: 3 }, { id: "ceremony", points: 3 }, { id: "place", points: 3 }, { id: "faluche", points: 3 }],
}
