import { useState } from 'react'
import type { ComponentType, ReactNode, SVGProps } from 'react'
import Bell from 'lucide-react/dist/esm/icons/bell.js'
import ChevronDown from 'lucide-react/dist/esm/icons/chevron-down.js'
import ChevronsLeft from 'lucide-react/dist/esm/icons/chevrons-left.js'
import ChevronsRight from 'lucide-react/dist/esm/icons/chevrons-right.js'
import LogOut from 'lucide-react/dist/esm/icons/log-out.js'
import PanelsTopLeft from 'lucide-react/dist/esm/icons/panels-top-left.js'
import Menu from 'lucide-react/dist/esm/icons/menu.js'
import X from 'lucide-react/dist/esm/icons/x.js'
import { apiFetch, backendHref } from '../../lib/api'
import './ManageShell.css'

export type ShellIcon = ComponentType<SVGProps<SVGSVGElement> & { size?: number }>

export type ShellNavItem = {
  label: string
  href: string
  icon: ShellIcon
  active?: boolean
}
type ManageShellProps = {
  brand: string
  brandDetail?: string
  logo?: string
  nav: ShellNavItem[]
  title: string
  subtitle?: string
  userName?: string
  userAvatar?: string
  userRole?: string
  actions?: ReactNode
  notificationsHref?: string
  showNotifications?: boolean
  className?: string
  children: ReactNode
  accent?: string
  schoolOptions?: Array<{ id: number; name: string }>
  selectedSchool?: number | null
  workspaceSelectorLabel?: string
  onSchoolChange?: (schoolId: number) => void
  sidebarMode?: 'default' | 'compact' | 'hidden'
  onSidebarModeChange?: (mode: 'default' | 'compact') => void
}

export function ManageShell({
  brand,
  brandDetail,
  logo,
  nav,
  title,
  subtitle,
  userName = 'Account',
  userAvatar,
  userRole = 'Workspace',
  actions,
  notificationsHref,
  showNotifications = true,
  className = '',
  children,
  accent = '#0b4bcb',
  schoolOptions,
  selectedSchool,
  workspaceSelectorLabel = 'School workspace',
  onSchoolChange,
  sidebarMode = 'default',
  onSidebarModeChange,
}: ManageShellProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const hospitality = className.includes('manage-app--hospitality')
  const accountItems = hospitality ? nav.filter((item) => item.label === 'Profile' || item.label === 'Settings') : []

  async function signOut() {
    if (isSigningOut) return
    setIsSigningOut(true)
    try {
      const response = await apiFetch<{ redirectPath?: string }>('/api/session/logout/', {
        method: 'POST',
      })
      window.location.assign(response.redirectPath || '/login/')
    } catch {
      window.location.assign(backendHref('/logout/'))
    }
  }

  const sidebar = (
    <aside className={`manage-sidebar ${hospitality ? 'border-(--manage-line)! bg-(--manage-page)! text-(--manage-ink)! [&_.manage-brand]:border-(--manage-line)! [&_.manage-account]:border-(--manage-line)! [&_small]:text-(--manage-muted)! [&_.manage-account>button]:border-(--manage-line)! [&_.manage-account>button]:text-(--manage-ink)!' : ''}`}>
      <div className="manage-brand">
        <span className="manage-brand-mark">
          {logo ? <img src={logo} alt="" /> : brand.slice(0, 1).toUpperCase()}
        </span>
        {sidebarMode !== 'hidden' && onSidebarModeChange ? (
          <button
            type="button"
            className="manage-sidebar-toggle"
            onClick={() => onSidebarModeChange(sidebarMode === 'compact' ? 'default' : 'compact')}
            aria-label={sidebarMode === 'compact' ? 'Expand platform navigation' : 'Collapse platform navigation'}
            title={sidebarMode === 'compact' ? 'Expand navigation' : 'Collapse navigation'}
          >
            {sidebarMode === 'compact' ? <ChevronsRight size={16} /> : <ChevronsLeft size={16} />}
          </button>
        ) : null}
        <span>
          <span className="block type-supporting!">{brand}</span>
          {brandDetail ? <small className="type-caption!">{brandDetail}</small> : null}
        </span>
      </div>
      <nav className="manage-nav" aria-label={`${brand} navigation`}>
        {nav.filter((item) => !hospitality || !accountItems.includes(item)).map((item) => {
          const Icon = item.icon
          return (
            <a
              className={`type-supporting! ${item.active ? 'is-active' : ''} ${hospitality ? 'text-(--manage-ink)! hover:bg-(--manage-selected)! hover:text-(--manage-accent)! [&.is-active]:bg-(--manage-selected)! [&.is-active]:text-(--manage-accent)!' : ''}`}
              href={item.href}
              key={item.href}
              onClick={() => setMenuOpen(false)}
            >
              <Icon size={17} aria-hidden="true" />
              <span className="type-supporting!">{item.label}</span>
            </a>
          )
        })}
      </nav>
      <div className="manage-account">
        {hospitality && accountItems.length > 0 ? <div className="manage-account-menu-wrap">
          <button type="button" className="manage-avatar manage-account-trigger" onClick={() => setAccountOpen(!accountOpen)} aria-label="Open account menu" aria-expanded={accountOpen} onKeyDown={(event) => { if (event.key === 'Escape') setAccountOpen(false) }}>
            {userAvatar ? <img src={userAvatar} alt="" /> : userName.slice(0, 2).toUpperCase()}
          </button>
          {accountOpen ? <div className="manage-account-menu" role="menu" aria-label="Account menu">
            {accountItems.map((item) => { const Icon = item.icon; return <a role="menuitem" className="type-supporting!" href={item.href} key={item.href} aria-current={item.active ? 'page' : undefined}><Icon size={17} aria-hidden="true" />{item.label}</a> })}
          </div> : null}
        </div> :
        <span className="manage-avatar">
          {userAvatar ? <img src={userAvatar} alt="" /> : userName.slice(0, 2).toUpperCase()}
        </span>}
        <span>
          <span className="block type-supporting!">{userName}</span>
          {userRole ? <small className="type-caption!">{userRole}</small> : null}
        </span>
        <a className="manage-account-switch" href="/workspaces/" title="Switch workspace" aria-label="Switch workspace">
          <PanelsTopLeft size={16} />
        </a>
        <button type="button" onClick={signOut} title="Sign out" aria-label="Sign out" disabled={isSigningOut}>
          <LogOut size={16} />
        </button>
      </div>
    </aside>
  )

  return (
    <div className={`manage-app manage-app--sidebar-${sidebarMode} ${className} ${hospitality ? 'bg-(--manage-page)! text-(--manage-ink)!' : ''}`.trim()} style={{ '--manage-accent': accent } as React.CSSProperties}>
      {sidebarMode !== 'hidden' ? sidebar : null}
      <div
        className={`manage-overlay motion-safe:transition-opacity motion-safe:duration-200 motion-safe:starting:opacity-0${menuOpen ? ' is-open' : ''}`}
        onClick={() => setMenuOpen(false)}
        aria-hidden="true"
      />
      <div className={`manage-mobile-drawer motion-safe:transition-transform motion-safe:duration-200 motion-safe:starting:-translate-x-full${menuOpen ? ' is-open' : ''}`}>
        <button
          className="manage-icon-button manage-close"
          type="button"
          onClick={() => setMenuOpen(false)}
          aria-label="Close navigation"
        >
          <X size={18} />
        </button>
        {sidebar}
      </div>

      <main className={`manage-main ${hospitality ? 'bg-(--manage-page)!' : ''}`}>
        <header className={`manage-header ${hospitality ? 'border-(--manage-line)! bg-(--manage-page)! text-(--manage-ink)!' : ''}`}>
          <button
            className="manage-icon-button manage-menu"
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={19} />
          </button>
          <div className="manage-title">
            <h1 className="type-page-title">{title}</h1>
            {subtitle ? <p className="type-supporting">{subtitle}</p> : null}
          </div>
          <div className="manage-header-actions">
            {schoolOptions && schoolOptions.length > 0 ? (
              <label className="manage-school-select">
                <span className="sr-only">{workspaceSelectorLabel}</span>
                <select
                  value={selectedSchool ?? ''}
                  onChange={(event) => onSchoolChange?.(Number(event.target.value))}
                >
                  {schoolOptions.map((school) => (
                    <option value={school.id} key={school.id}>{school.name}</option>
                  ))}
                </select>
                <ChevronDown size={14} aria-hidden="true" />
              </label>
            ) : null}
            {!showNotifications ? null : notificationsHref ? (
              <a className="manage-icon-button" href={notificationsHref} title="Notifications" aria-label="Notifications">
                <Bell size={17} />
              </a>
            ) : (
              <button className="manage-icon-button" type="button" title="Notifications" aria-label="Notifications">
                <Bell size={17} />
              </button>
            )}
            {actions}
          </div>
        </header>
        <div className="manage-content">{children}</div>
      </main>
    </div>
  )
}
