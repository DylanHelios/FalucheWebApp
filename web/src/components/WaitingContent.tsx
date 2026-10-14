import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { BookOpen } from "lucide-react"
import { PageHeader } from "@/components/catalogue"
import { Button } from "@/components/ui/button"

export default function WaitingPage({ title }: { title: string }) {
  const { t } = useTranslation()
  return <div className="page-container"><PageHeader eyebrow={t("common.comingSoon")} title={title} intro={t("common.waitingDescription")} /><section className="reading-panel"><BookOpen aria-hidden="true" size={34} /><p>{t("common.waitingSource")}</p><Button asChild variant="outline"><Link to="/">{t("common.backHome")}</Link></Button></section></div>
}
