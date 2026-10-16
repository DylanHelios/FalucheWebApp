import i18n from "i18next"
import { initReactI18next } from "react-i18next"
import { readBrowserPreference } from "./lib/browser-storage"

import en from "./locales/en.json"
import fr from "./locales/fr.json"

i18n.on("languageChanged", (language) => {
  if (typeof document !== "undefined") {
    document.documentElement.lang = language.startsWith("en") ? "en" : "fr"
  }
})

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    fr: { translation: fr },
  },
  lng: readBrowserPreference("faluche-language") === "en" ? "en" : "fr",
  fallbackLng: "fr",
  interpolation: { escapeValue: false },
})

export default i18n
