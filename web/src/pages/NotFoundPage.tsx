import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { PageHeader } from "@/components/catalogue"
import { Button } from "@/components/ui/button"

export default function NotFoundPage() {
  const { t } = useTranslation()
  return <div className="page-container"><PageHeader title={t("common.notFound")} intro={t("common.notFoundText")} /><Button asChild><Link to="/">{t("common.backHome")}</Link></Button></div>
}
