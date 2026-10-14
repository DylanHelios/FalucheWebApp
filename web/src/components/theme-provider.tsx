import { createContext, useContext, useEffect, useState } from "react"
import { readBrowserPreference, writeBrowserPreference } from "@/lib/browser-storage"

type Theme = "dark" | "light" | "system"

type ThemeProviderProps = {
  children: React.ReactNode
  defaultTheme?: Theme
  storageKey?: string
}

type ThemeProviderState = {
  theme: Theme
  setTheme: (theme: Theme) => void
}

const initialState: ThemeProviderState = {
  theme: "system",
  setTheme: () => null,
}

const ThemeProviderContext = createContext<ThemeProviderState>(initialState)

export function ThemeProvider({
  children,
  defaultTheme = "system",
  storageKey = "vite-ui-theme",
  ...props
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(
    () => {
      const storedTheme = readBrowserPreference(storageKey)
      return storedTheme === "light" || storedTheme === "dark" || storedTheme === "system"
        ? storedTheme
        : defaultTheme
    }
  )

  useEffect(() => {
    if (typeof window === "undefined") return
    const root = window.document.documentElement

    const applyTheme = (resolvedTheme: "light" | "dark") => {
      root.classList.remove("light", "dark")
      root.classList.add(resolvedTheme)
    }

    if (theme === "system") {
      if (typeof window.matchMedia !== "function") {
        applyTheme("light")
        return
      }

      const media = window.matchMedia("(prefers-color-scheme: dark)")
      const updateSystemTheme = () => applyTheme(media.matches ? "dark" : "light")
      updateSystemTheme()

      if (typeof media.addEventListener === "function" && typeof media.removeEventListener === "function") {
        media.addEventListener("change", updateSystemTheme)
        return () => media.removeEventListener("change", updateSystemTheme)
      }
      return
    }

    applyTheme(theme)
  }, [theme])

  const value = {
    theme,
    setTheme: (theme: Theme) => {
      setTheme(theme)
      writeBrowserPreference(storageKey, theme)
    },
  }

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  )
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext)

  if (context === undefined)
    throw new Error("useTheme must be used within a ThemeProvider")

  return context
}
