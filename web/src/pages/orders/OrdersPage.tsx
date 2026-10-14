import { useTranslation } from "react-i18next"
import WaitingContent from "@/components/WaitingContent"

export default function OrdersPage() {
  const { t } = useTranslation()
  return <WaitingContent title={t("nav.ordres")} />
}
