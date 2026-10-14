import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { ArrowRight } from "lucide-react"
import { PageHeader } from "@/components/catalogue"
import { localCommunities } from "@/data/local-communities"

export default function LocalCommunitiesPage() {
  const { t } = useTranslation()
  return <div className="page-container local-overview">
    <PageHeader eyebrow={t("common.localCode")} title={t("nav.localParticularities")} intro={t("dijon.cityIndexIntro")} />
    <nav className="local-paths" aria-label={t("nav.localParticularities")}>
      {localCommunities.map((city) => <Link key={city.id} to={city.path}><span className="eyebrow">{t("dijon.cityIndexEyebrow")}</span><strong>{t(city.nameKey)}</strong><span>{t("dijon.cityIndexDescription")}</span><ArrowRight aria-hidden="true" size={20} /></Link>)}
    </nav>
  </div>
}
