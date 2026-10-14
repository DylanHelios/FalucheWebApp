import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useTranslation } from "react-i18next"
import { writeBrowserPreference } from "@/lib/browser-storage"

export function LanguageSwitcher() {
  const { i18n } = useTranslation()

  const changeLanguage = (lng: "en" | "fr") => {
    i18n.changeLanguage(lng)
    writeBrowserPreference("faluche-language", lng)
  }

  const currentLang = i18n.language?.toUpperCase() || "FR"

  const flagMap: { [key: string]: string } = {
    EN: "🇬🇧",
    FR: "🇫🇷",
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon" aria-label={i18n.language === "en" ? "Choose language" : "Choisir la langue"}>
          {flagMap[currentLang]}
          <span className="sr-only">{i18n.language === "en" ? "Choose language" : "Choisir la langue"}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => changeLanguage("en")}>
          🇬🇧 EN
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => changeLanguage("fr")}>
          🇫🇷 FR
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
