import { useTranslation } from "react-i18next"
import WaitingContent from "@/components/WaitingContent"

export default function GeraldinesPage() {
  const { t } = useTranslation()
  return <WaitingContent title={t("nav.geraldines")} />
}
