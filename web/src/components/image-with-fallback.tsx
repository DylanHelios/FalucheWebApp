import { useState } from "react"
import { ImageOff } from "lucide-react"
import { useTranslation } from "react-i18next"

function ImageContent({ src, alt, lazy }: { src?: string; alt: string; lazy: boolean }) {
  const { t } = useTranslation()
  const [failed, setFailed] = useState(false)
  return src && !failed
    ? <img src={src} alt={alt} loading={lazy ? "lazy" : undefined} onError={() => setFailed(true)} />
    : <span role="img" aria-label={t("common.imageUnavailable")}><ImageOff aria-hidden="true" size={36} /></span>
}

export function ImageWithFallback({ url, alt = "", lazy = false }: { url?: string | null; alt?: string; lazy?: boolean }) {
  const src = url ?? null
  return <ImageContent key={src ?? "missing"} src={src ?? undefined} alt={alt} lazy={lazy} />
}
