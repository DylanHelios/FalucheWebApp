import { BrowserRouter, Routes, Route } from "react-router-dom"
import { ThemeProvider } from "@/components/theme-provider"
import { SidebarProvider } from "@/components/ui/sidebar"
import "./i18n"

import Layout from "./components/layout/Layout"
import Home from "./pages/home/Home"

import Insigne from "./pages/insignes/Insigne"
import InsignesCirculaire from "./pages/insignes/circulaire/InsigneCirculaire"
import InsignesAutodecerne from "./pages/insignes/autodecerne/InsigneAutodecerne"
import InsignesCroix from "./pages/insignes/croix/InsigneCroix"
import InsignesPartenaire from "./pages/insignes/partenaire/InsignePartenaire"
import InsignesElu from "./pages/insignes/élu/InsignesElu"
import InsignesRegion from "./pages/insignes/region/InsignesRegion"

import Embleme from "./pages/emblèmes/Embleme"
import EmblemeSatin from "./pages/emblèmes/satin/EmblemeSatin"
import EmblemeVelour from "./pages/emblèmes/velour/EmblemeVelour"
import QuizEmblemesPage from "./pages/quiz/QuizEmblemes"
import QuizInsignesPage from "./pages/quiz/QuizInsignes"


import HistoryPotager from "./pages/potager/history/HistoryPotager"
import InsignesPotager from "./pages/potager/Insigne/InsignePotager"

import Heraldique from "./pages/heraldique/Heraldique"

import Bacchus from "./pages/histoire/bacchus/Bacchus"
import Gambrinus from "./pages/histoire/gambrinus/Gambrinus"
import ProvincesPage from "./pages/ruban/Region"

export default function App() {
  return (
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
  )
}
