import { useTranslation } from "react-i18next"
import { editorialStories } from "@/data/editorial-stories"
import type { EditorialStoryId } from "@/types/EditorialStory"

export function EditorialStoryVersions({ storyId }: { storyId: EditorialStoryId }) {
  const { t } = useTranslation()
  const story = editorialStories[storyId]
  const cover = story.versions[story.versions.length - 1].images[0]

  return <>
    <figure className="story-cover"><img src={cover.src} alt={t(cover.altKey)} decoding="async" /><figcaption>{t(cover.captionKey)}</figcaption></figure>
    {story.noteKeys.map((key) => <p className="story-editorial-note" key={key}>{t(key)}</p>)}
    <div className="story-transcriptions">
      <p className="eyebrow">{t("history.journey.versionsHeading")}</p>
      <p className="small-note">{t("history.journey.versionsIntro")}</p>
      {story.versions.map((version, index) => <details className="story-version" key={version.id} open={index === 0}>
        <summary><span className="story-version-index">0{index + 1}</span><span className="story-version-title">{t(version.titleKey)}<small>{t(version.editionKey)}</small></span><span className="story-version-toggle" aria-hidden="true">+</span></summary>
        <div className="story-version-body">
          <p className="story-source">{t(version.sourceKey)}</p>
          {version.paragraphKeys.map((key) => <p key={key}>{t(key)}</p>)}
          {version.images.filter((image) => image.src !== cover.src).map((image) => <figure key={image.src}>
            <img src={image.src} alt={t(image.altKey)} loading="lazy" decoding="async" />
            <figcaption className="small-note">{t(image.captionKey)}</figcaption>
          </figure>)}
        </div>
      </details>)}
    </div>
  </>
}
