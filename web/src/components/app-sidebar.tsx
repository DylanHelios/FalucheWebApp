import { Fragment, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { ChevronDown, GraduationCap } from "lucide-react"
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem, useSidebar } from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { LanguageSwitcher } from "@/components/language-switcher"
import { ModeToggle } from "@/components/mode-toggle"
import { chapterNavItems, navItems, normalizePathname, type NavItem } from "@/site-map"

function hasActiveDescendant(item: NavItem, pathname: string): boolean {
  return Boolean(item.children?.some((child) => normalizePathname(child.path) === pathname || hasActiveDescendant(child, pathname)))
}

export function AppSidebar() {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const normalizedPathname = normalizePathname(pathname)
  const { setOpenMobile } = useSidebar()
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({})
  const closeMobile = () => setOpenMobile(false)
  const renderSubItems = (children: NavItem[]) => children.map((child) => {
    const active = normalizedPathname === normalizePathname(child.path)
    const descendantActive = hasActiveDescendant(child, normalizedPathname)
    const expanded = openGroups[child.path] ?? descendantActive
    const groupActive = active || (descendantActive && !expanded)
    const groupId = `nav-group-${child.path.slice(1).replaceAll("/", "-")}`
    return <Fragment key={child.path}>
      {child.sectionKey && <li className="sidebar-subsection"><span>{t(child.sectionKey)}</span></li>}
      <SidebarMenuSubItem>
        <div className={child.children ? "nav-row nav-subrow" : undefined}>
          <SidebarMenuSubButton asChild isActive={groupActive}><Link to={child.path} onClick={closeMobile} aria-current={active ? "page" : descendantActive && !expanded ? "location" : undefined}>{t(child.key)}</Link></SidebarMenuSubButton>
          {child.children && <Button type="button" variant="ghost" size="icon" className="nav-expand" aria-label={`${t(expanded ? "common.collapse" : "common.expand")} ${t(child.key)}`} aria-expanded={expanded} aria-controls={groupId} onClick={() => setOpenGroups((previous) => ({ ...previous, [child.path]: !expanded }))}><ChevronDown size={16} aria-hidden="true" className={expanded ? "" : "-rotate-90"} /></Button>}
        </div>
        {child.children && <SidebarMenuSub id={groupId} hidden={!expanded} className={expanded ? undefined : "hidden"}>{renderSubItems(child.children)}</SidebarMenuSub>}
      </SidebarMenuSubItem>
    </Fragment>
  })

  return <Sidebar className="site-sidebar">
    <SidebarHeader className="brand-block">
      <Link to="/" onClick={closeMobile} className="brand-link"><GraduationCap aria-hidden="true" size={28} /><span><strong>La Faluche</strong><small>{t("common.brandTagline")}</small></span></Link>
    </SidebarHeader>
    <SidebarContent className="site-navigation">
      <SidebarGroup>
        <p className="sidebar-caption">{t("sidebar.discover")}</p>
        <SidebarMenu>
          {navItems.map((item, index) => {
            const active = normalizedPathname === normalizePathname(item.path)
            const childActive = hasActiveDescendant(item, normalizedPathname)
            const expanded = openGroups[item.path] ?? childActive
            const groupActive = active || (childActive && !expanded)
            const groupId = `nav-group-${item.path.slice(1).replaceAll("/", "-")}`
            return <Fragment key={item.path}>
              {index === chapterNavItems.length && <li className="sidebar-subsection"><span>{t("sidebar.more")}</span></li>}
              <SidebarMenuItem>
                <div className="nav-row">
                  <SidebarMenuButton asChild isActive={groupActive}>
                    <Link to={item.path} onClick={closeMobile} aria-current={active ? "page" : childActive && !expanded ? "location" : undefined}>{t(item.key)}</Link>
                  </SidebarMenuButton>
                  {item.children && <Button type="button" variant="ghost" size="icon" className="nav-expand" aria-label={`${t(expanded ? "common.collapse" : "common.expand")} ${t(item.key)}`} aria-expanded={expanded} aria-controls={groupId} onClick={() => setOpenGroups((previous) => ({ ...previous, [item.path]: !expanded }))}><ChevronDown size={16} aria-hidden="true" className={expanded ? "" : "-rotate-90"} /></Button>}
                </div>
                {item.children && <SidebarMenuSub id={groupId} hidden={!expanded} className={expanded ? undefined : "hidden"}>{renderSubItems(item.children)}</SidebarMenuSub>}
              </SidebarMenuItem>
            </Fragment>
          })}
        </SidebarMenu>
      </SidebarGroup>
    </SidebarContent>
    <SidebarFooter className="sidebar-controls"><LanguageSwitcher /><ModeToggle /></SidebarFooter>
  </Sidebar>
}
