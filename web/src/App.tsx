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
  return <BrowserRouter><ThemeProvider defaultTheme="light" storageKey="faluche-theme"><SidebarProvider><Routes><Route element={<Layout />}>
    {siteRoutes.map(({ path }) => {
      const Page = routeComponents[path]
      return <Route key={path} path={path} element={<Page />} />
    })}
  </Route></Routes></SidebarProvider></ThemeProvider></BrowserRouter>
}
