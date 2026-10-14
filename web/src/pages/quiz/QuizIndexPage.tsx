import { useTranslation } from "react-i18next"
import { PageHeader, RouteCard } from "@/components/catalogue"

export default function QuizLanding() {
  const { t } = useTranslation()
  return <div className="page-container"><PageHeader eyebrow={t("nav.quiz")} title={t("quiz.chooseTitle")} intro={t("quiz.chooseIntro")} /><div className="route-grid"><RouteCard to="/quiz/emblemes" title={t("nav.quizEmblemes")} description={t("quiz.emblemesDescription")} /><RouteCard to="/quiz/insignes" title={t("nav.quizInsignes")} description={t("quiz.insignesDescription")} /></div></div>
}
