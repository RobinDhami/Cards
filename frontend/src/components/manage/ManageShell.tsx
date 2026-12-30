import { ThemeButton } from '../../lib/theme'
import { useRef, useState } from 'react'
import type { ComponentType, ReactNode, SVGProps } from 'react'
import Bell from 'lucide-react/dist/esm/icons/bell.js'
import ChevronDown from 'lucide-react/dist/esm/icons/chevron-down.js'
import ChevronsLeft from 'lucide-react/dist/esm/icons/chevrons-left.js'
import ChevronsRight from 'lucide-react/dist/esm/icons/chevrons-right.js'
import LogOut from 'lucide-react/dist/esm/icons/log-out.js'
import PanelsTopLeft from 'lucide-react/dist/esm/icons/panels-top-left.js'
import Menu from 'lucide-react/dist/esm/icons/menu.js'
import X from 'lucide-react/dist/esm/icons/x.js'
import { AnchoredPopover } from './AnchoredPopover'
import { apiFetch, backendHref } from '../../lib/api'

const workspaceStyleIsActive = "[.hospitality-tabs_button&]:[background:#0b4bcb] [.hospitality-tabs_button&]:[color:#fff] [.hospitality-public-tabs_button&]:[background:#0b4bcb] [.hospitality-public-tabs_button&]:[color:#fff] [.hospitality-admin-tabs_button&]:[background:#fff] [.hospitality-admin-tabs_button&]:[color:#0e6576] [.hospitality-admin-tabs_button&]:[box-shadow:0_4px_12px_#123b4a18]"

const workspaceStyleManageAppHospitality = ""
const workspaceStyleManageAppHospitalityThemeDark = "[@media_(max-width:960px)]:[&_.hospitality-mobile-nav]:[border-color:rgba(148,163,184,.2)] [@media_(max-width:960px)]:[&_.hospitality-mobile-nav]:[background:rgba(17,24,39,.97)] [@media_(max-width:960px)]:[&_.hospitality-mobile-more-sheet]:[border-color:rgba(148,163,184,.2)] [@media_(max-width:960px)]:[&_.hospitality-mobile-more-sheet]:[background:rgba(17,24,39,.97)] [@media_(max-width:960px)]:[&_.hospitality-mobile-nav>a:not(.hospitality-mobile-scan)]:[color:#aebcd0] [@media_(max-width:960px)]:[&_.hospitality-mobile-nav>button]:[color:#aebcd0] [@media_(max-width:960px)]:[&_.hospitality-mobile-nav>a.is-active]:[color:#60a5fa] [@media_(max-width:960px)]:[&_.hospitality-mobile-nav>button.is-active]:[color:#60a5fa] [@media_(max-width:960px)]:[&_.hospitality-mobile-scan>span]:[border-color:#111827] [@media_(max-width:960px)]:[&_.hospitality-mobile-scan>span]:[background:#2563eb] [@media_(max-width:960px)]:[&_.hospitality-mobile-more-sheet_header]:[border-color:rgba(148,163,184,.2)] [@media_(max-width:960px)]:[&_.hospitality-mobile-more-sheet_header_strong]:[color:#e5edf7] [@media_(max-width:960px)]:[&_.hospitality-mobile-more-sheet_:is(a,.hospitality-mobile-more-action)]:[color:#e5edf7] [@media_(max-width:960px)]:[&_.hospitality-mobile-more-sheet_header_button]:[border-color:#3b4658] [@media_(max-width:960px)]:[&_.hospitality-mobile-more-sheet_header_button]:[background:#1f2937] [@media_(max-width:960px)]:[&_.hospitality-mobile-more-sheet_header_button]:[color:#dce5f1] [@media_(max-width:960px)]:[&_.hospitality-mobile-more-sheet_a.is-active]:[background:#1e3a5f] [@media_(max-width:960px)]:[&_.hospitality-mobile-more-sheet_a.is-active]:[color:#93c5fd] [@media_(max-width:960px)]:[&_.hospitality-notification-control_.manage-icon-button]:[border-color:#475569]! [@media_(max-width:960px)]:[&_.hospitality-notification-control_.manage-icon-button]:[background:#273449]! [@media_(max-width:960px)]:[&_.hospitality-notification-control_.manage-icon-button]:[color:#e2e8f0]!"
const workspaceStyleManageAppHospitalityThemeLight = "[@media_(max-width:960px)]:[&_.hospitality-notification-control_.manage-icon-button]:[border-color:#cbd5e1]! [@media_(max-width:960px)]:[&_.hospitality-notification-control_.manage-icon-button]:[background:#fff]! [@media_(max-width:960px)]:[&_.hospitality-notification-control_.manage-icon-button]:[color:#0f172a]!"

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
  const [profileOpen, setProfileOpen] = useState(false)
  const profileTrigger = useRef<HTMLButtonElement>(null)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const hospitality = className.includes('manage-app--hospitality')
  const workspaceStyles = hospitality ? `${workspaceStyleManageAppHospitality} ${className.includes('manage-app--hospitality-theme-dark') ? workspaceStyleManageAppHospitalityThemeDark : workspaceStyleManageAppHospitalityThemeLight}` : ''
  const hospitalityTheme = hospitality ? [
    'type-supporting max-[640px]:w-full max-[640px]:min-w-0 max-[640px]:overflow-x-hidden',
    '[&_.manage-main]:max-[640px]:min-w-0 [&_.manage-content]:max-[640px]:min-w-0',
    '[&_h1]:text-(--manage-ink)! [&_h2]:text-(--manage-ink)! [&_h3]:text-(--manage-ink)!',
    '[&_p]:text-(--manage-muted) [&_small]:text-(--manage-muted)',
    '[&_:is(.manage-card,.hospitality-feedback-card,.hospitality-analytics-panel,.hospitality-menu-rail,.hospitality-menu-table-panel,.business-profile-form-card,.business-profile-preview-panel,.rewards-program-form,.rewards-program-preview,.rewards-member-table-card,.operational-activity__list,.operational-activity__intro)]:border-(--manage-line)!',
    '[&_:is(.manage-card,.hospitality-feedback-card,.hospitality-analytics-panel,.hospitality-menu-rail,.hospitality-menu-table-panel,.business-profile-form-card,.business-profile-preview-panel,.rewards-program-form,.rewards-program-preview,.rewards-member-table-card,.operational-activity__list,.operational-activity__intro)]:bg-(--manage-surface)!',
    '[&_:is(.manage-button,.manage-icon-button,.hospitality-menu-rail>button,.hospitality-menu-filters_button,.feedback-status-tabs_button)]:border-(--manage-line)!',
    '[&_:is(.manage-button,.manage-icon-button,.hospitality-menu-rail>button,.hospitality-menu-filters_button,.feedback-status-tabs_button)]:text-(--manage-ink)!',
    '[&_:is(.manage-button,.manage-icon-button,.hospitality-menu-rail>button,.hospitality-menu-filters_button,.feedback-status-tabs_button)]:bg-(--manage-surface)!',
    '[&_:is(.manage-button.is-primary,.feedback-status-tabs_button.is-active,.hospitality-menu-filters_button.is-active,.hospitality-menu-rail>button.is-active)]:bg-primary!',
    '[&_:is(.manage-button.is-primary,.feedback-status-tabs_button.is-active,.hospitality-menu-filters_button.is-active,.hospitality-menu-rail>button.is-active)]:text-primary-foreground!',
    '[&_.dashboard-search-dialog]:border-(--manage-line)! [&_.dashboard-search-dialog]:bg-(--manage-surface)!',
    '[&_.dashboard-search-results_a]:text-(--manage-ink)! [&_.dashboard-search-results_a:hover]:bg-(--manage-selected)!',
  ].join(' ') : ''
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
    <aside className={`manage-sidebar fixed inset-y-0 left-0 z-20 flex w-60 flex-col border-r border-(--manage-line) bg-(--manage-surface) text-(--manage-ink) max-[960px]:hidden ${sidebarMode === 'compact' ? 'w-16' : ''} ${hospitality ? '[&_.manage-brand]:border-(--manage-line) [&_.manage-account]:border-(--manage-line) [&_small]:text-(--manage-muted) [&_.manage-account>button]:border-(--manage-line) [&_.manage-account>button]:text-(--manage-ink)' : ''}`}>
      <div className={`manage-brand relative flex min-h-18 items-center gap-3 border-b border-(--manage-line) px-4 py-3.5 ${sidebarMode === 'compact' ? 'justify-center px-2' : ''}`}>
        <span className={`manage-brand-mark grid size-[38px] flex-none place-items-center overflow-hidden rounded-lg bg-(--manage-accent) text-lg font-bold text-white ${sidebarMode === 'compact' ? "size-8 [&_img]:hidden [&:after]:content-['T2C'] [&:after]:text-xs" : ''}`}>
          {logo ? <img className="size-full bg-white object-contain" src={logo} alt="" /> : brand.slice(0, 1).toUpperCase()}
        </span>
        {sidebarMode !== 'hidden' && onSidebarModeChange ? (
          <button
            type="button"
            className={`manage-sidebar-toggle ml-auto inline-grid size-7 flex-none place-items-center rounded-md border border-(--manage-line) bg-(--manage-surface) text-muted cursor-pointer hover:bg-surface-subtle ${sidebarMode === 'compact' ? 'absolute left-12 top-[76px] z-[2] size-6 shadow-sm' : ''}`}
            onClick={() => onSidebarModeChange(sidebarMode === 'compact' ? 'default' : 'compact')}
            aria-label={sidebarMode === 'compact' ? 'Expand platform navigation' : 'Collapse platform navigation'}
            title={sidebarMode === 'compact' ? 'Expand navigation' : 'Collapse navigation'}
          >
            {sidebarMode === 'compact' ? <ChevronsRight size={16} /> : <ChevronsLeft size={16} />}
          </button>
        ) : null}
        {sidebarMode !== 'compact' ? <span className="[&>span]:block [&>small]:mt-0.5 [&>small]:block [&>small]:text-muted">
          <span className="block max-w-[154px] overflow-hidden type-supporting! text-ellipsis whitespace-nowrap">{brand}</span>
          {brandDetail ? <small className="type-caption!">{brandDetail}</small> : null}
        </span> : null}
      </div>
      <nav className={`manage-nav grid gap-1 overflow-y-auto px-2.5 py-3.5 ${sidebarMode === 'compact' ? 'px-2.5' : ''}`} aria-label={`${brand} navigation`}>
        {nav.filter((item) => !hospitality || !accountItems.includes(item)).map((item) => {
          const Icon = item.icon
          return (
            <a
              className={`flex min-h-10 items-center gap-2.5 rounded-md px-2.5 text-muted no-underline whitespace-nowrap hover:bg-surface-subtle hover:text-foreground [&.is-active]:bg-primary-soft [&.is-active]:text-primary ${sidebarMode === 'compact' ? 'justify-center px-0' : ''} ${item.active ? 'is-active' : ''} ${hospitality ? 'text-(--manage-ink)! hover:bg-(--manage-selected)! hover:text-(--manage-accent)! [&.is-active]:bg-(--manage-selected)! [&.is-active]:text-(--manage-accent)!' : ''} ${workspaceStyleIsActive}`}
              href={item.href}
              key={item.href}
              onClick={() => setMenuOpen(false)}
            >
              <Icon size={17} aria-hidden="true" />
              {sidebarMode !== 'compact' ? <span className="type-supporting!">{item.label}</span> : null}
            </a>
          )
        })}
      </nav>
      <div className={`manage-account mt-auto grid grid-cols-[34px_minmax(0,1fr)_30px_30px] items-center gap-2 border-t border-(--manage-line) p-3 [&>span]:block [&>span>span]:block [&>span>small]:mt-0.5 [&>span>small]:block [&_strong]:overflow-hidden [&_strong]:text-xs [&_strong]:text-ellipsis [&_strong]:whitespace-nowrap ${sidebarMode === 'compact' ? 'flex justify-center px-2' : ''}`}>
        {hospitality && accountItems.length > 0 ? <div className="manage-account-menu-wrap relative">
          <button type="button" className="manage-avatar manage-account-trigger grid size-[34px] place-items-center overflow-hidden rounded-full border-0 bg-blue-soft p-0 text-primary text-xs font-bold cursor-pointer" onClick={() => setAccountOpen(!accountOpen)} aria-label="Open account menu" aria-expanded={accountOpen} onKeyDown={(event) => { if (event.key === 'Escape') setAccountOpen(false) }}>
            {userAvatar ? <img className="size-full rounded-full object-cover" src={userAvatar} alt="" /> : userName.slice(0, 2).toUpperCase()}
          </button>
          {accountOpen ? <div className="manage-account-menu absolute bottom-[calc(100%+12px)] left-0 z-30 min-w-[190px] rounded-xl border border-slate-600 bg-slate-900 p-1.5 shadow-xl" role="menu" aria-label="Account menu">
            {accountItems.map((item) => { const Icon = item.icon; return <a role="menuitem" className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-slate-100 no-underline hover:bg-slate-700 focus-visible:bg-slate-700 aria-[current=page]:bg-slate-700" href={item.href} key={item.href} aria-current={item.active ? 'page' : undefined}><Icon size={17} aria-hidden="true" />{item.label}</a> })}
          </div> : null}
        </div> :
        <span className="manage-avatar grid size-[34px] place-items-center rounded-full bg-blue-soft text-primary text-xs font-bold">
          {userAvatar ? <img className="size-full rounded-full object-cover" src={userAvatar} alt="" /> : userName.slice(0, 2).toUpperCase()}
        </span>}
        <span>
          <span className={`block type-supporting! ${sidebarMode === 'compact' ? 'hidden' : ''}`}>{userName}</span>
          {userRole ? <small className={`type-caption! ${sidebarMode === 'compact' ? 'hidden' : ''}`}>{userRole}</small> : null}
        </span>
        <a className={`manage-account-switch inline-grid size-8 place-items-center rounded-md border border-(--manage-line) bg-(--manage-surface) text-muted hover:bg-surface-subtle ${sidebarMode === 'compact' ? 'hidden' : ''}`} href="/workspaces/" title="Switch workspace" aria-label="Switch workspace">
          <PanelsTopLeft size={16} />
        </a>
        <button
          type="button"
          className={`manage-icon-button inline-grid size-8 place-items-center rounded-md border border-(--manage-line) bg-(--manage-surface) text-(--manage-ink) cursor-pointer hover:border-(--t2c-theme-border-strong) hover:bg-(--manage-selected) hover:text-primary ${sidebarMode === 'compact' ? 'hidden' : ''} ${hospitality ? 'border-(--manage-line)! bg-(--manage-surface)! text-(--manage-ink)! hover:bg-(--manage-selected)!' : ''}`}
          onClick={signOut}
          title="Sign out"
          aria-label="Sign out"
          disabled={isSigningOut}
        >
          <LogOut size={16} />
        </button>
      </div>
    </aside>
  )

  return (
    <div className={`manage-app [&_.manage-button]:rounded-(--t2c-radius-button)! [&_.manage-icon-button]:rounded-(--t2c-radius-button)! manage-app--sidebar-${sidebarMode} min-h-screen bg-(--manage-page) font-sans text-(--manage-ink) ${className} ${hospitalityTheme} ${workspaceStyles} ${hospitality ? 'bg-(--manage-page)! text-(--manage-ink)! [&_input:not([type=checkbox]):not([type=radio])]:border-(--manage-line)! [&_input:not([type=checkbox]):not([type=radio])]:bg-(--manage-surface)! [&_input:not([type=checkbox]):not([type=radio])]:text-(--manage-ink)! [&_select]:border-(--manage-line)! [&_select]:bg-(--manage-surface)! [&_select]:text-(--manage-ink)! [&_textarea]:border-(--manage-line)! [&_textarea]:bg-(--manage-surface)! [&_textarea]:text-(--manage-ink)!' : ''}`.trim()} style={{ '--manage-accent': accent } as React.CSSProperties}>
      {sidebarMode !== 'hidden' ? sidebar : null}
      <div
        className={`manage-overlay fixed inset-0 z-[30] hidden bg-slate-900/40 motion-safe:transition-opacity motion-safe:duration-200 motion-safe:starting:opacity-0 ${menuOpen ? 'max-[960px]:block' : 'max-[960px]:hidden'}`}
        onClick={() => setMenuOpen(false)}
        aria-hidden="true"
      />
      <div className={`manage-mobile-drawer fixed inset-y-0 left-0 z-[31] hidden w-[min(280px,88vw)] overflow-y-auto bg-(--manage-surface) motion-safe:transition-transform motion-safe:duration-200 motion-safe:starting:-translate-x-full ${menuOpen ? 'max-[960px]:block' : 'max-[960px]:hidden'} [&>.manage-sidebar]:static [&>.manage-sidebar]:min-h-screen [&>.manage-sidebar]:w-full [&>.manage-sidebar]:max-[960px]:flex! [&>.manage-sidebar]:max-[960px]:border-r-0`}>
        <button
          className="manage-icon-button manage-close absolute right-3 top-3 z-[2] inline-grid size-8 place-items-center rounded-md border border-(--manage-line) bg-(--manage-surface) text-(--manage-ink) cursor-pointer hover:border-(--t2c-theme-border-strong) hover:bg-(--manage-selected) hover:text-primary"
          type="button"
          onClick={() => setMenuOpen(false)}
          aria-label="Close navigation"
        >
          <X size={18} />
        </button>
        {sidebar}
      </div>

      <main className={`manage-main min-w-0 ${sidebarMode === 'default' ? 'ml-60' : sidebarMode === 'compact' ? 'ml-16' : 'ml-0'} max-[960px]:ml-0 ${hospitality ? 'bg-(--manage-page)!' : ''}`}>
        <header className={`manage-header sticky top-0 z-[15] flex min-h-18 items-center gap-3 border-b border-(--manage-line) bg-(--manage-surface)/95 px-5 py-3 backdrop-blur-xl max-[640px]:px-3 max-[640px]:py-2.5 ${sidebarMode === 'hidden' ? 'hidden' : ''} ${hospitality ? 'border-(--manage-line)! bg-(--manage-page)! text-(--manage-ink)! max-[640px]:sticky! max-[640px]:min-h-16! max-[640px]:flex-nowrap! max-[640px]:px-3! max-[640px]:py-2.5!' : ''}`}>
          <button
            className={`manage-icon-button manage-menu hidden size-8 place-items-center rounded-md border border-(--manage-line) bg-(--manage-surface) text-(--manage-ink) cursor-pointer hover:border-(--t2c-theme-border-strong) hover:bg-(--manage-selected) hover:text-primary max-[960px]:inline-grid ${hospitality ? 'max-[640px]:relative max-[640px]:z-[2]' : ''}`}
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={19} />
          </button>
          <div className={`manage-title min-w-0 flex-1 ${hospitality ? 'max-[640px]:min-w-0 max-[640px]:pr-0!' : ''}`}>
            <h1 className="type-page-title">{title}</h1>
            {subtitle ? <p className="mt-[3px] type-supporting text-muted max-[640px]:hidden">{subtitle}</p> : null}
          </div>
          <div className={`manage-header-actions relative flex items-center gap-2 max-[640px]:gap-1.5 ${hospitality ? 'max-[640px]:static! max-[640px]:flex! max-[640px]:w-auto! max-[640px]:flex-none! max-[640px]:gap-[5px]!' : ''}`}>
            {schoolOptions && schoolOptions.length > 0 ? (
              <label className={`manage-school-select relative ${hospitality ? 'max-[640px]:block max-[640px]:min-w-0' : 'max-[640px]:hidden'}`}>
                <span className="sr-only">{workspaceSelectorLabel}</span>
                <select className={`min-w-[170px] appearance-none rounded-md border border-(--manage-line) bg-(--manage-surface) py-2 pl-2.5 pr-8 text-xs text-(--manage-ink) [font-family:inherit] ${hospitality ? 'max-[640px]:w-full max-[640px]:min-w-0' : ''}`}
                  value={selectedSchool ?? ''}
                  onChange={(event) => onSchoolChange?.(Number(event.target.value))}
                >
                  {schoolOptions.map((school) => (
                    <option value={school.id} key={school.id}>{school.name}</option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" size={14} aria-hidden="true" />
              </label>
            ) : null}
            <button ref={profileTrigger} type="button" className="manage-profile-trigger inline-flex min-h-10 max-w-[220px] cursor-pointer items-center gap-2 rounded-(--t2c-radius-button) border border-(--manage-line) bg-(--manage-surface) py-1 pl-1 pr-2.5 text-(--manage-ink) hover:bg-(--manage-selected) max-[640px]:max-w-[170px]" aria-expanded={profileOpen} aria-label={`Open profile menu for ${userName || 'account'}`} onClick={() => setProfileOpen((open) => !open)}>
              <span className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-full bg-blue-soft text-xs font-semibold text-primary">{userAvatar ? <img className="size-full object-cover" src={userAvatar} alt="" /> : (userName || 'User').trim().slice(0, 2).toUpperCase()}</span>
              <span className="truncate text-sm font-medium">{userName || 'Account'}</span>
              <ChevronDown className={`shrink-0 transition-transform duration-150 ${profileOpen ? 'rotate-180' : ''}`} size={15} aria-hidden="true" />
            </button>
            {profileOpen ? <AnchoredPopover anchor={profileTrigger} onClose={() => setProfileOpen(false)} label="Profile and dashboard actions" width={304} className="grid gap-1 rounded-2xl border border-(--manage-line) bg-(--manage-surface) p-2 text-(--manage-ink) shadow-xl motion-safe:transition-[opacity,translate] motion-safe:duration-150 motion-safe:starting:opacity-0 motion-safe:starting:-translate-y-1 motion-reduce:transition-none">
              <div className="mb-1 flex items-center gap-3 border-b border-(--manage-line) px-2 py-2.5">
                <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-blue-soft text-sm font-semibold text-primary">{userAvatar ? <img className="size-full object-cover" src={userAvatar} alt="" /> : (userName || 'User').trim().slice(0, 2).toUpperCase()}</span>
                <span className="grid min-w-0 gap-0.5"><strong className="truncate text-sm font-semibold">{userName || 'Account'}</strong>{userRole ? <small className="truncate text-xs text-muted">{userRole}</small> : null}</span>
              </div>
              {showNotifications && !hospitality ? notificationsHref ? <a className="inline-flex min-h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium text-foreground no-underline hover:bg-surface-subtle" href={notificationsHref}><Bell size={17} />Notifications</a> : <div className="inline-flex min-h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium text-foreground"><Bell size={17} />Notifications</div> : null}
              {actions ? <div className="grid gap-1 [&_.manage-button]:min-h-10! [&_.manage-button]:w-full! [&_.manage-button]:justify-start! [&_.manage-button]:gap-3! [&_.manage-button]:rounded-xl! [&_.manage-button]:border-0! [&_.manage-button]:px-3! [&_.manage-button]:text-left! [&_.manage-icon-button]:min-h-10! [&_.manage-icon-button]:w-full! [&_.manage-icon-button]:justify-start! [&_.manage-icon-button]:gap-3! [&_.manage-icon-button]:rounded-xl! [&_.manage-icon-button]:border-0! [&_.manage-icon-button]:px-3! [&_.manage-icon-button]:text-left!">{actions}</div> : null}
              {!hospitality ? <ThemeButton showLabel /> : null}
            </AnchoredPopover> : null}
          </div>
        </header>
        <div className="manage-content mx-auto max-w-[1500px] p-[18px] max-[640px]:p-3">{children}</div>
      </main>
    </div>
  )
}
