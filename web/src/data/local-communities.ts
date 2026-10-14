/** Published city sections. Add another entry only with sourced local content. */
export const localCommunities = [
  {
    id: "dijon",
    path: "/dijon",
    nameKey: "nav.dijon",
    particularitiesKey: "nav.dijonParticularities",
    quizKey: "nav.dijonQuiz",
  },
] as const

export type LocalCommunityId = (typeof localCommunities)[number]["id"]
