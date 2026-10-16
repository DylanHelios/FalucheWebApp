export type EditorialStoryId = "bacchus" | "gambrinus" | "rabelais" | "potager"
export type EditorialStoryVersionId = "transmission" | "dijon"

export type EditorialStoryImage = {
  src: string
  altKey: string
  captionKey: string
}

export type EditorialStoryVersion = {
  id: EditorialStoryVersionId
  titleKey: string
  editionKey: string
  sourceKey: string
  paragraphKeys: string[]
  images: EditorialStoryImage[]
}

export type EditorialStory = {
  id: EditorialStoryId
  introKey: string
  noteKeys: string[]
  versions: EditorialStoryVersion[]
}
