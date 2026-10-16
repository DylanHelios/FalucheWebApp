import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { ArrowRight } from "lucide-react"
import { PageHeader, SourceBadge } from "@/components/catalogue"
import { useCatalogue } from "@/hooks/useCatalogue"
import { groupDijonParticularities } from "@/data/dijon-particularities"

export default function DijonOverviewPage() {
  const { t } = useTranslation()
  const { items } = useCatalogue({ kind: "dijon" })
  const count = groupDijonParticularities(items).length
  const source = items[0]?.source
  return <div className="page-container local-overview">
    <PageHeader eyebrow={t("common.localCode")} title={t("nav.dijon")} intro={t("dijon.overviewIntro")} />
    <p className="source-warning">{t("dijon.warning")}</p>
    <nav className="local-paths" aria-label={t("dijon.choosePath")}>
      <Link to="/dijon/particularites"><span className="eyebrow">01 · {t("dijon.read")}</span><strong>{t("nav.dijonParticularities")}</strong><span>{t("dijon.readDescription", { count })}</span><ArrowRight aria-hidden="true" size={20} /></Link>
      <Link to="/dijon/quiz"><span className="eyebrow">02 · {t("dijon.practice")}</span><strong>{t("nav.dijonQuiz")}</strong><span>{t("dijon.quizDescription")}</span><ArrowRight aria-hidden="true" size={20} /></Link>
    </nav>
    {source && <div className="local-source-note"><p>{t("dijon.sourceIntro")}</p><SourceBadge source={source} /></div>}
  </div>
}
