import { useTranslation } from "react-i18next"
import { PageHeader, RouteCard } from "@/components/catalogue"

export default function PotagerIndexPage() {
  const { t } = useTranslation()
  return <div className="page-container">
    <PageHeader eyebrow={t("common.nationalCode")} title={t("nav.potager")} intro={t("potager.indexIntro")} />
    <div className="route-grid">
      <RouteCard to="/potager/history" title={t("nav.potagerHistory")} description={t("potager.historyDescription")} />
      <RouteCard to="/potager/insignes" title={t("nav.potagerInsignes")} description={t("potager.badgesDescription")} />
    </div>
  </div>
}
