import { lazy } from "react"
import { BrowserRouter, Route, Routes } from "react-router-dom"
import { ThemeProvider } from "@/components/theme-provider"
import { SidebarProvider } from "@/components/ui/sidebar"
import Layout from "@/components/layout/Layout"
import { siteRoutes } from "@/site-map"
import { pageLoaders } from "@/routing/page-loaders"
import "./i18n"

const routeComponents = Object.fromEntries(siteRoutes.map(({ path }) => {
  const loadPage = pageLoaders[path]
  if (!loadPage) throw new Error(`Missing page module for ${path}`)
  return [path, lazy(loadPage)]
}))

export default function App() {
  /*return (
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <SidebarProvider>
        <BrowserRouter basename="/proxy.php/quizz">
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Home />} />

              <Route path="/histoire/bacchus" element={<Bacchus />} />
              <Route path="/histoire/gambrinus" element={<Gambrinus />} />
        
              <Route path="/insignes" element={<Insigne />} />
              <Route path="/insignes/circulaire" element={<InsignesCirculaire />} />
              <Route path="/insignes/autodecerne" element={<InsignesAutodecerne />} />
              <Route path="/insignes/croix" element={<InsignesCroix />} />
              <Route path="/insignes/partenaire" element={<InsignesPartenaire />} />
              <Route path="/insignes/elu" element={<InsignesElu />} />
              <Route path="/insignes/region" element={<InsignesRegion />} />

              <Route path="/emblemes" element={<Embleme />} />
              <Route path="/emblemes/satin" element={<EmblemeSatin />} />
              <Route path="/emblemes/velours" element={<EmblemeVelour />} />
              <Route path="/quiz" element={<QuizEmblemesPage />} />
              <Route path="/quiz/emblemes" element={<QuizEmblemesPage />} />
              <Route path="/quiz/insignes" element={<QuizInsignesPage />} />

              <Route path="/potager/history" element={<HistoryPotager />} />
              <Route path="/potager/insignes" element={<InsignesPotager />} />

              <Route path="/heraldique" element={<Heraldique />} />
              <Route path="/rubans" element={<ProvincesPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </SidebarProvider>
    </ThemeProvider>
  )*/
  return <BrowserRouter><ThemeProvider defaultTheme="light" storageKey="faluche-theme"><SidebarProvider><Routes><Route element={<Layout />}>
    {siteRoutes.map(({ path }) => {
      const Page = routeComponents[path]
      return <Route key={path} path={path} element={<Page />} />
    })}
  </Route></Routes></SidebarProvider></ThemeProvider></BrowserRouter>
}
