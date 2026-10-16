import type { EditorialStory, EditorialStoryId } from "@/types/EditorialStory"

const imageUrls = {
  "transmission-bacchus.png": new URL("../assets/stories/transmission-bacchus.png", import.meta.url).href,
  "dijon-bacchus.jpg": new URL("../assets/stories/dijon-bacchus.jpg", import.meta.url).href,
  "transmission-gambrinus.png": new URL("../assets/stories/transmission-gambrinus.png", import.meta.url).href,
  "dijon-gambrinus.jpg": new URL("../assets/stories/dijon-gambrinus.jpg", import.meta.url).href,
  "transmission-rabelais.png": new URL("../assets/stories/transmission-rabelais.png", import.meta.url).href,
  "transmission-gargantua.png": new URL("../assets/stories/transmission-gargantua.png", import.meta.url).href,
  "dijon-rabelais.jpg": new URL("../assets/stories/dijon-rabelais.jpg", import.meta.url).href,
  "dijon-gargantua.jpg": new URL("../assets/stories/dijon-gargantua.jpg", import.meta.url).href,
  "dijon-potager.jpg": new URL("../assets/stories/dijon-potager.jpg", import.meta.url).href,
}

const version = (
  story: EditorialStoryId,
  id: "transmission" | "dijon",
  paragraphCount: number,
  imageFiles: string[],
  imageCount = imageFiles.length,
) => ({
  id,
  titleKey: `stories.transcripts.${story}.versions.${id}.title`,
  editionKey: `stories.transcripts.${story}.versions.${id}.edition`,
  sourceKey: `stories.transcripts.${story}.versions.${id}.source`,
  paragraphKeys: Array.from({ length: paragraphCount }, (_, index) => `stories.transcripts.${story}.versions.${id}.paragraphs.p${String(index + 1).padStart(2, "0")}`),
  images: Array.from({ length: imageCount }, (_, index) => ({
    src: imageUrls[imageFiles[index] as keyof typeof imageUrls],
    altKey: `stories.transcripts.${story}.versions.${id}.imageAlt${index ? index + 1 : ""}`,
    captionKey: `stories.transcripts.${story}.versions.${id}.imageCaption${index ? index + 1 : ""}`,
  })),
})

export const editorialStories: Record<EditorialStoryId, EditorialStory> = {
  bacchus: {
    id: "bacchus",
    introKey: "stories.transcripts.bacchus.intro",
    noteKeys: [],
    versions: [
      version("bacchus", "transmission", 1, ["transmission-bacchus.png"]),
      version("bacchus", "dijon", 1, ["dijon-bacchus.jpg"]),
    ],
  },
  gambrinus: {
    id: "gambrinus",
    introKey: "stories.transcripts.gambrinus.intro",
    noteKeys: [],
    versions: [
      version("gambrinus", "transmission", 6, ["transmission-gambrinus.png"]),
      version("gambrinus", "dijon", 5, ["dijon-gambrinus.jpg"]),
    ],
  },
  rabelais: {
    id: "rabelais",
    introKey: "stories.transcripts.rabelais.intro",
    noteKeys: ["stories.transcripts.rabelais.difference"],
    versions: [
      version("rabelais", "transmission", 12, ["transmission-rabelais.png", "transmission-gargantua.png"]),
      version("rabelais", "dijon", 5, ["dijon-rabelais.jpg", "dijon-gargantua.jpg"]),
    ],
  },
  potager: {
    id: "potager",
    introKey: "stories.potagerIntro",
    noteKeys: ["stories.transcripts.potager.scopeNote"],
    versions: [
      version("potager", "dijon", 2, ["dijon-potager.jpg"]),
    ],
  },
}
