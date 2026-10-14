import { Fragment, Suspense, useLayoutEffect, useRef } from "react"
import { Link, Outlet, useLocation, useNavigationType } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { getBreadcrumbs } from "@/site-map"

export default function Layout() {
  const { t } = useTranslation()
  const { pathname, hash } = useLocation()
  const navigationType = useNavigationType()
  const previousPathname = useRef(pathname)
  useLayoutEffect(() => {
    const pathChanged = previousPathname.current !== pathname
    previousPathname.current = pathname
    if (pathChanged && navigationType !== "POP" && !hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" })
    }
  }, [pathname, hash, navigationType])
  const breadcrumbs = getBreadcrumbs(pathname)
  return <>
    <a className="skip-link" href="#main-content">{t("common.skipToContent")}</a>
    <AppSidebar />
    <div className="site-content">
      <header className="site-topbar">
        <SidebarTrigger />
        <nav aria-label={t("common.breadcrumb")} className="breadcrumbs">
          {breadcrumbs.map((item, index) => <Fragment key={item.path}>
            {index > 0 && <span aria-hidden="true">/</span>}
            {index === breadcrumbs.length - 1
              ? <span aria-current="page">{t(item.key)}</span>
              : <Link to={item.path}>{t(item.key)}</Link>}
          </Fragment>)}
        </nav>
      </header>
      <main id="main-content" tabIndex={-1}><Suspense fallback={<div role="status" className="page-container"><div className="state-panel">{t("common.loading")}</div></div>}><Outlet /></Suspense></main>
      <footer className="site-footer">{t("common.footer")}</footer>
    </div>
  </>
}
