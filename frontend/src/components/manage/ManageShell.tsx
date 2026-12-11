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

const workspaceStyleIsActive = "[.hospitality-tabs_button&]:[background:#0b4bcb] [.hospitality-tabs_button&]:[color:#fff] [.hospitality-public-tabs_button&]:[background:#0b4bcb] [.hospitality-public-tabs_button&]:[color:#fff] [.hospitality-admin-tabs_button&]:[background:#fff] [.hospitality-admin-tabs_button&]:[color:#0e6576] [.hospitality-admin-tabs_button&]:[box-shadow:0_4px_12px_#123b4a18]"

const workspaceStyleManageAppHospitality = "[--manage-page:#f8fafc] [background:#f8fafc] [&>.manage-sidebar]:[width:232px] [&>.manage-sidebar]:[border-right:1px_solid_rgba(255,255,255,.1)] [&>.manage-sidebar]:[color:#edf6ff] [&>.manage-sidebar]:[box-shadow:none] [&>.manage-main]:[margin-left:232px] [&_.manage-brand]:[min-height:72px] [&_.manage-brand]:[border-color:rgba(255,255,255,.1)] [&_.manage-brand]:[padding:14px_16px] [&_.manage-brand-mark]:[width:38px] [&_.manage-brand-mark]:[height:38px] [&_.manage-brand-mark]:[border-radius:50%] [&_.manage-brand-mark]:[background:#fff] [&_.manage-brand_strong]:[max-width:165px] [&_.manage-brand_strong]:[color:#f7fbff] [&_.manage-brand_strong]:[font-size:14px] [&_.manage-brand_small]:[color:#b7cce0] [&_.manage-brand_small]:[font-size:11px] [&_.manage-brand_small]:[line-height:1.25] [&_.manage-account_small]:[color:#b7cce0] [&_.manage-account_small]:[font-size:11px] [&_.manage-account_small]:[line-height:1.45] [&_.manage-nav]:[gap:3px] [&_.manage-nav]:[padding:16px_10px] [&_.manage-nav_a]:[min-height:40px] [&_.manage-nav_a]:[gap:11px] [&_.manage-nav_a]:[border-radius:4px] [&_.manage-nav_a]:[padding:9px_10px] [&_.manage-nav_a]:[color:#d9e6f2] [&_.manage-nav_a]:[font-size:13px] [&_.manage-nav_a]:[font-weight:500] [&_.manage-nav_a:hover]:[background:rgba(255,255,255,.08)] [&_.manage-nav_a:hover]:[color:#fff] [&_.manage-nav_a.is-active]:[background:#1d4ed8] [&_.manage-nav_a.is-active]:[color:#fff] [&_.manage-nav_a.is-active]:[box-shadow:none] [&_.manage-account]:[grid-template-columns:40px_minmax(0,_1fr)_32px] [&_.manage-account]:[border-color:rgba(255,255,255,.12)] [&_.manage-account]:[padding:14px_16px] [&_.manage-avatar]:[width:40px] [&_.manage-avatar]:[height:40px] [&_.manage-avatar]:[background:#e9f1ff] [&_.manage-avatar]:[color:#0d3655] [&_.manage-account_strong]:[color:#f6fbff] [&_.manage-account_strong]:[font-size:12px] [&_.manage-account-switch]:[display:none] [&_.manage-account_button]:[width:32px] [&_.manage-account_button]:[height:32px] [&_.manage-account_button]:[border-color:rgba(255,255,255,.12)] [&_.manage-account_button]:[background:rgba(255,255,255,.05)] [&_.manage-account_button]:[color:#eef7ff] [&_.manage-header]:[min-height:58px] [&_.manage-header]:[border:0] [&_.manage-header]:[background:#fff] [&_.manage-header]:[padding:10px_20px] [&_.manage-title_h1]:[font-size:18px] [&_.manage-title_h1]:[letter-spacing:-.015em] [&_.manage-title_p]:[margin-top:2px] [&_.manage-title_p]:[font-size:12px] [&_.manage-header-actions_.manage-button]:[min-height:32px] [&_.manage-header-actions_.manage-button]:[border-radius:4px] [&_.manage-header-actions_.manage-button]:[padding-inline:12px] [&_.manage-header-actions_.manage-button]:[font-size:13px] [&_.manage-header-actions_.manage-button]:[background:#2563eb] [&_.manage-content]:[max-width:none] [&_.manage-content]:[padding:16px_20px_28px] [&_.manage-app--sidebar-compact_.manage-main]:[margin-left:64px] [@media(max-width:1200px)]:[&>.manage-sidebar]:[width:216px] [@media(max-width:1200px)]:[&>.manage-main]:[margin-left:216px] [@media(max-width:1200px)]:[&_.manage-header]:[padding-inline:16px] [@media(max-width:1200px)]:[&_.manage-content]:[padding-inline:16px] [@media(max-width:1200px)]:[&_.manage-brand]:[padding:20px] [@media(max-width:1200px)]:[&_.manage-nav]:[padding-inline:12px] [@media(max-width:960px)]:[&>.manage-main]:[margin-left:0] [@media(max-width:960px)]:[&_.manage-header]:[min-height:56px] [@media(max-width:960px)]:[&_.manage-header]:[padding:16px] [@media(max-width:960px)]:[&_.manage-title_h1]:[font-size:18px] [@media(max-width:960px)]:[&_.manage-title_p]:[font-size:12px] [@media(max-width:960px)]:[&_.manage-content]:[padding:12px] [&_.manage-mobile-drawer>.manage-sidebar]:[color:#edf6ff] [&_.manage-brand]:[background:transparent] [&_.manage-nav]:[background:transparent] [&_.manage-account]:[background:transparent] [--hospitality-page-title:18px] [--hospitality-section-title:16px] [--hospitality-subsection-title:14px] [--hospitality-body:14px] [--hospitality-meta:12px] [--hospitality-control-height:36px] [--hospitality-row-height:62px] [&_.manage-content]:[font-size:var(--hospitality-body)] [&_.manage-content]:[line-height:1.4] [&_.manage-title_h1]:[line-height:1.12] [&_.manage-title_p]:[line-height:1.3] [&_.manage-content_h2]:[font-size:var(--hospitality-section-title)] [&_.manage-content_h2]:[line-height:1.25] [&_.manage-content_h3]:[font-size:var(--hospitality-subsection-title)] [&_.manage-content_h3]:[line-height:1.3] [&_.manage-content_:is(small,.form-field_small,.form-file_small)]:[font-size:var(--hospitality-meta)] [&_.manage-button]:[min-height:32px] [&_.manage-button]:[border-radius:4px] [&_.manage-button]:[padding:6px_12px] [&_.manage-button]:[font-size:13px] [&_.form-control]:[min-height:32px] [&_.form-control]:[border-radius:4px] [&_.form-control]:[font-size:13px] [&_.manage-school-select_select]:[min-height:var(--hospitality-control-height)] [&_.manage-school-select_select]:[border-radius:7px] [&_.manage-school-select_select]:[font-size:12px] [&_.form-label]:[font-size:11px] [&_.manage-card]:[border-radius:10px] [&_.manage-alert]:[padding:9px_11px] [&_.manage-alert]:[font-size:11px] [&_.manage-header-actions]:[gap:8px] [&_.manage-nav_a_svg]:[width:18px] [&_.manage-nav_a_svg]:[height:18px] [&_:is(.hospitality-analytics-grid,.hospitality-analytics-columns,.hospitality-profile-grid,.hospitality-menu-admin)]:[gap:12px] [&_:is(.hospitality-analytics-grid_article,.hospitality-feedback-card,.hospitality-contact-source)]:[padding:12px] [&_.hospitality-analytics-grid_strong]:[font-size:26px] [&_:is(.hospitality-metric-card,.hospitality-touchpoint-card,.hospitality-attention-panel)_:is(strong,b)]:[font-size:14px] [@media(max-width:960px)]:[--hospitality-page-title:24px] [@media(max-width:960px)]:[&_.manage-content]:[font-size:12px] [--manage-ink:#0f172a] [--manage-muted:#475569] [--manage-line:rgba(0,0,0,.08)] [--manage-accent:#2563eb] [&_.manage-mobile-drawer>.manage-sidebar]:[box-shadow:none] [&_.manage-header]:[border-bottom:1px_solid_var(--manage-line)] [&_.manage-button]:[font-weight:500] [&_.form-control]:[padding:6px_8px] [&_.manage-header-actions_.manage-button]:[font-weight:500] [&_.manage-content]:[padding-top:0] [&_:is(.manage-card,.menu-category-panel,.hospitality-menu-rail,.hospitality-menu-table-panel)]:[border:.5px_solid_var(--manage-line)] [&_:is(.manage-card,.menu-category-panel,.hospitality-menu-rail,.hospitality-menu-table-panel)]:[border-radius:6px] [&_:is(.manage-card,.menu-category-panel,.hospitality-menu-rail,.hospitality-menu-table-panel)]:[box-shadow:none] [&_:is(.hospitality-analytics-grid_article,.hospitality-feedback-card,.hospitality-contact-source,.hospitality-category-picker)]:[border:.5px_solid_var(--manage-line)] [&_:is(.hospitality-analytics-grid_article,.hospitality-feedback-card,.hospitality-contact-source,.hospitality-category-picker)]:[border-radius:6px] [&_:is(.hospitality-analytics-grid_article,.hospitality-feedback-card,.hospitality-contact-source,.hospitality-category-picker)]:[background:#fff] [&_:is(.hospitality-analytics-grid_article,.hospitality-feedback-card,.hospitality-contact-source,.hospitality-category-picker)]:[box-shadow:none] [&_:is(.manage-button,.form-control)]:[border-radius:4px] [&_.manage-content_:is(table)]:[font-variant-numeric:tabular-nums] [&_.category-icon]:[width:32px] [&_.category-icon]:[height:32px] [&_.category-icon]:[border-radius:4px] [&_.category-visibility]:[padding:5px_8px] [&_.manage-brand_strong]:[font-weight:600] [&_.manage-title_h1]:[font-weight:600] [&_.manage-content_:is(h2,h3)]:[font-weight:600] [&_.manage-content_strong]:[font-weight:600] [&_.manage-header-actions_.manage-button:hover]:[background:#1d4ed8] [&_>_.manage-sidebar]:[width:240px] [&_>_.manage-main]:[margin-left:240px] [&_.manage-brand]:[gap:10px] [&_.manage-brand_strong]:[line-height:1.2] [&_.manage-brand_small]:[margin-top:3px] [&_.manage-nav_a]:[line-height:1.2] [&_.manage-nav_a_svg]:[flex:0_0_18px] [&_.manage-account]:[gap:10px] [&_.manage-avatar]:[font-size:11px] [&_.manage-account_strong]:[font-weight:600] [@media_(max-width:_1200px)]:[&_>_.manage-sidebar]:[width:224px] [@media_(max-width:_1200px)]:[&_>_.manage-main]:[margin-left:224px] [@media_(max-width:_960px)]:[&_>_.manage-main]:[margin-left:0] [@media_(max-width:_960px)]:[&_.manage-brand]:[min-height:64px] [@media_(max-width:_960px)]:[&_.manage-brand]:[padding:12px_14px] [@media_(max-width:_960px)]:[&_.manage-nav]:[padding-block:12px] [@media_(max-width:_960px)]:[&_.manage-mobile-drawer.is-open]:[width:min(240px,_82vw)] [@media_(max-width:_960px)]:[&_.manage-mobile-drawer.is-open]:[background:#0f172a] [@media_(max-width:_960px)]:[&_.manage-mobile-drawer.is-open_>_.manage-sidebar]:[width:100%] [@media_(max-width:_960px)]:[&_.manage-mobile-drawer.is-open_>_.manage-sidebar]:[border-right:0] [@media_(max-width:960px)]:[&_.manage-menu]:[display:none]! [@media_(max-width:960px)]:[&_.manage-mobile-drawer]:[display:none]! [@media_(max-width:960px)]:[&_.manage-overlay]:[display:none]! [@media_(max-width:960px)]:[&_.manage-header]:[position:sticky] [@media_(max-width:960px)]:[&_.manage-header]:[top:0] [@media_(max-width:960px)]:[&_.manage-header]:[z-index:35] [@media_(max-width:960px)]:[&_.manage-header]:[min-height:64px] [@media_(max-width:960px)]:[&_.manage-header]:[flex-wrap:nowrap] [@media_(max-width:960px)]:[&_.manage-header]:[gap:10px] [@media_(max-width:960px)]:[&_.manage-header]:[padding:10px_14px] [@media_(max-width:960px)]:[&_.manage-header]:[background:var(--manage-page)] [@media_(max-width:960px)]:[&_.manage-title]:[flex:1] [@media_(max-width:960px)]:[&_.manage-title]:[min-width:0] [@media_(max-width:960px)]:[&_.manage-title]:[padding:0] [@media_(max-width:960px)]:[&_.manage-title_h1]:[overflow:hidden] [@media_(max-width:960px)]:[&_.manage-title_h1]:[font-size:20px] [@media_(max-width:960px)]:[&_.manage-title_h1]:[line-height:1.2] [@media_(max-width:960px)]:[&_.manage-title_h1]:[text-overflow:ellipsis] [@media_(max-width:960px)]:[&_.manage-title_h1]:[white-space:nowrap] [@media_(max-width:960px)]:[&_.manage-header-actions]:[display:flex] [@media_(max-width:960px)]:[&_.manage-header-actions]:[flex:none] [@media_(max-width:960px)]:[&_.manage-header-actions]:[width:auto] [@media_(max-width:960px)]:[&_.manage-header-actions]:[gap:7px] [@media_(max-width:960px)]:[&_.manage-school-select]:[display:none]! [@media_(max-width:960px)]:[&_.manage-header-actions_.hospitality-notification-control]:[display:block]! [@media_(max-width:960px)]:[&_.manage-header-actions_:is(.dashboard-header-tools,.hospitality-theme-toggle)]:[display:none]! [@media_(max-width:960px)]:[&_.hospitality-preview-action]:[order:1] [@media_(max-width:960px)]:[&_.hospitality-notification-control]:[order:2] [@media_(max-width:960px)]:[&_.manage-header-actions_.manage-icon-button]:[display:grid]! [@media_(max-width:960px)]:[&_.manage-header-actions_.manage-icon-button]:[width:44px] [@media_(max-width:960px)]:[&_.manage-header-actions_.manage-icon-button]:[min-width:44px] [@media_(max-width:960px)]:[&_.manage-header-actions_.manage-icon-button]:[height:44px] [@media_(max-width:960px)]:[&_.manage-header-actions_.manage-icon-button]:[min-height:44px] [@media_(max-width:960px)]:[&_.manage-header-actions_.manage-icon-button]:[place-items:center] [@media_(max-width:960px)]:[&_.manage-header-actions_.manage-icon-button]:[border:1px_solid_#d9e2ed]! [@media_(max-width:960px)]:[&_.manage-header-actions_.manage-icon-button]:[border-radius:11px]! [@media_(max-width:960px)]:[&_.manage-header-actions_.manage-icon-button]:[background:#fff]! [@media_(max-width:960px)]:[&_.manage-header-actions_.manage-icon-button]:[padding:0]! [@media_(max-width:960px)]:[&_.manage-header-actions_.manage-icon-button]:[color:#0f172a]! [@media_(max-width:960px)]:[&_.manage-header-actions_.manage-icon-button]:[box-shadow:none]! [@media_(max-width:960px)]:[&_.manage-content]:[padding:14px_14px_calc(94px_+_env(safe-area-inset-bottom))] [@media_(max-width:520px)]:[&_.manage-header]:[padding-inline:12px] [@media_(max-width:520px)]:[&_.manage-header-actions]:[gap:6px] [@media_(max-width:520px)]:[&_.manage-header-actions_.manage-icon-button]:[width:44px] [@media_(max-width:520px)]:[&_.manage-header-actions_.manage-icon-button]:[min-width:44px] [@media_(max-width:520px)]:[&_.manage-header-actions_.manage-icon-button]:[height:44px] [@media_(max-width:520px)]:[&_.manage-header-actions_.manage-icon-button]:[min-height:44px] [@media_(max-width:520px)]:[&_.manage-header-actions_.manage-icon-button]:[border-radius:10px]! [@media_(max-width:520px)]:[&_.manage-header-actions_.manage-icon-button_svg]:[width:19px] [@media_(max-width:520px)]:[&_.manage-header-actions_.manage-icon-button_svg]:[height:19px] [@media_(max-width:960px)]:[&_.manage-header-actions_.hospitality-preview-action]:[display:none]! [@media_(max-width:960px)]:[&_.manage-header-actions_.hospitality-theme-toggle]:[display:none]! [@media_(max-width:960px)]:[&_.manage-header-actions_.dashboard-header-tools]:[display:block]! [@media_(max-width:960px)]:[&_.manage-header-actions_.dashboard-header-tools]:[order:3] [@media_(max-width:960px)]:[&_.manage-header-actions_.dashboard-header-tools_.manage-icon-button]:[display:grid]!"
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
  const [isSigningOut, setIsSigningOut] = useState(false)
  const hospitality = className.includes('manage-app--hospitality')
  const workspaceStyles = hospitality ? `${workspaceStyleManageAppHospitality} ${className.includes('manage-app--hospitality-theme-dark') ? workspaceStyleManageAppHospitalityThemeDark : workspaceStyleManageAppHospitalityThemeLight}` : ''
  const hospitalityTheme = hospitality ? [
    '[&_.manage-button]:rounded-full! [&_.manage-icon-button]:rounded-xl!',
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
    <aside className={`manage-sidebar ${hospitality ? 'border-(--manage-line)! bg-(--manage-surface)! text-(--manage-ink)! [&_.manage-brand]:border-(--manage-line)! [&_.manage-account]:border-(--manage-line)! [&_small]:text-(--manage-muted)! [&_.manage-account>button]:border-(--manage-line)! [&_.manage-account>button]:text-(--manage-ink)!' : ''}`}>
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
              className={`type-supporting! ${item.active ? 'is-active' : ''} ${hospitality ? 'text-(--manage-ink)! hover:bg-(--manage-selected)! hover:text-(--manage-accent)! [&.is-active]:bg-(--manage-selected)! [&.is-active]:text-(--manage-accent)!' : ''} ${workspaceStyleIsActive}`}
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
        <button
          type="button"
          className={hospitality ? 'border-(--manage-line)! bg-(--manage-surface)! text-(--manage-ink)! hover:bg-(--manage-selected)!' : undefined}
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
    <div className={`manage-app manage-app--sidebar-${sidebarMode} ${className} ${hospitalityTheme} ${workspaceStyles} ${hospitality ? 'bg-(--manage-page)! text-(--manage-ink)! [&_input:not([type=checkbox]):not([type=radio])]:border-(--manage-line)! [&_input:not([type=checkbox]):not([type=radio])]:bg-(--manage-surface)! [&_input:not([type=checkbox]):not([type=radio])]:text-(--manage-ink)! [&_select]:border-(--manage-line)! [&_select]:bg-(--manage-surface)! [&_select]:text-(--manage-ink)! [&_textarea]:border-(--manage-line)! [&_textarea]:bg-(--manage-surface)! [&_textarea]:text-(--manage-ink)!' : ''}`.trim()} style={{ '--manage-accent': accent } as React.CSSProperties}>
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
        <header className={`manage-header ${hospitality ? 'border-(--manage-line)! bg-(--manage-page)! text-(--manage-ink)! max-[640px]:sticky! max-[640px]:min-h-16! max-[640px]:flex-nowrap! max-[640px]:px-3! max-[640px]:py-2.5!' : ''}`}>
          <button
            className={`manage-icon-button manage-menu ${hospitality ? 'max-[640px]:relative max-[640px]:z-[2]' : ''}`}
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={19} />
          </button>
          <div className={`manage-title ${hospitality ? 'max-[640px]:min-w-0 max-[640px]:pr-0!' : ''}`}>
            <h1 className="type-page-title">{title}</h1>
            {subtitle ? <p className="type-supporting">{subtitle}</p> : null}
          </div>
          <div className={`manage-header-actions ${hospitality ? 'max-[640px]:static! max-[640px]:flex! max-[640px]:w-auto! max-[640px]:flex-none! max-[640px]:gap-[5px]! max-[640px]:[&>.manage-icon-button]:grid' : ''}`}>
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
