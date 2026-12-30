import { Component, lazy, Suspense, useEffect, useState, type ErrorInfo, type ReactNode } from 'react'
import { BrandLoader } from './components/BrandLoader'
import { apiFetch } from './lib/api'

const HomePage = lazy(() => import('./pages/home/HomePage').then((module) => ({ default: module.HomePage })))
const DashboardHome = lazy(() => import('./pages/dashboard/DashboardHome').then((module) => ({ default: module.DashboardHome })))
const PlatformSettings = lazy(() => import('./pages/dashboard/PlatformSettings').then((module) => ({ default: module.PlatformSettings })))
const PlatformActivity = lazy(() => import('./pages/dashboard/PlatformInsights').then((module) => ({ default: module.PlatformActivity })))
const PlatformReports = lazy(() => import('./pages/dashboard/PlatformInsights').then((module) => ({ default: module.PlatformReports })))
const PlatformTickets = lazy(() => import('./pages/dashboard/PlatformTickets').then((module) => ({ default: module.PlatformTickets })))
const OrganizationSupportTickets = lazy(() => import('./pages/dashboard/OrganizationSupportTickets').then((module) => ({ default: module.OrganizationSupportTickets })))
const CardOperations = lazy(() => import('./pages/dashboard/CardOperations').then((module) => ({ default: module.CardOperations })))
const PublicProfessionalProfile = lazy(() => import('./pages/profiles/PublicProfessionalProfile').then((module) => ({ default: module.PublicProfessionalProfile })))
const LoginPage = lazy(() => import('./pages/auth/LoginPage').then((module) => ({ default: module.LoginPage })))
const WorkspaceChooser = lazy(() => import('./pages/auth/LoginPage').then((module) => ({ default: module.WorkspaceChooser })))
const ProfessionalEditLogin = lazy(() => import('./pages/professional/ProfessionalWorkspace').then((module) => ({ default: module.ProfessionalEditLogin })))
const ProfessionalProfileDelete = lazy(() => import('./pages/professional/ProfessionalWorkspace').then((module) => ({ default: module.ProfessionalProfileDelete })))
const ProfessionalProfileEditor = lazy(() => import('./pages/professional/ProfessionalWorkspace').then((module) => ({ default: module.ProfessionalProfileEditor })))
const ProfessionalProfileList = lazy(() => import('./pages/professional/ProfessionalWorkspace').then((module) => ({ default: module.ProfessionalProfileList })))
const ProfessionalConnections = lazy(() => import('./pages/professional/ProfessionalConnections').then((module) => ({ default: module.ProfessionalConnections })))
const PublicStudentCard = lazy(() => import('./pages/students/StudentWorkspace').then((module) => ({ default: module.PublicStudentCard })))
const PublicClubMemberCard = lazy(() => import('./pages/students/StudentWorkspace').then((module) => ({ default: module.PublicClubMemberCard })))
const StudentEditLogin = lazy(() => import('./pages/students/StudentWorkspace').then((module) => ({ default: module.StudentEditLogin })))
const StudentEditor = lazy(() => import('./pages/students/StudentWorkspace').then((module) => ({ default: module.StudentEditor })))
const StudentOwnerDashboard = lazy(() => import('./pages/students/StudentWorkspace').then((module) => ({ default: module.StudentOwnerDashboard })))
const SchoolDashboardRouter = lazy(() => import('./pages/school/SchoolDashboard').then((module) => ({ default: module.SchoolDashboardRouter })))
const ClubOverviewPage = lazy(() => import('./pages/school/ClubWorkspace').then((module) => ({ default: module.ClubOverviewPage })))
const ClubMembersPage = lazy(() => import('./pages/school/ClubWorkspace').then((module) => ({ default: module.ClubMembersPage })))
const ClubProfileDesignPage = lazy(() => import('./pages/school/ClubWorkspace').then((module) => ({ default: module.ClubProfileDesignPage })))
const ClubInformationPage = lazy(() => import('./pages/school/ClubWorkspace').then((module) => ({ default: module.ClubInformationPage })))
const ClubMemberProfilePage = lazy(() => import('./pages/school/ClubWorkspace').then((module) => ({ default: module.ClubMemberProfilePage })))
const HospitalityWorkspace = lazy(() => import('./pages/hospitality/HospitalityWorkspace').then((module) => ({ default: module.HospitalityWorkspace })))
const HospitalitySettingsPage = lazy(() => import('./pages/hospitality/HospitalitySettings').then((module) => ({ default: module.HospitalitySettingsPage })))
const PublicHospitalityProfile = lazy(() => import('./pages/hospitality/HospitalityWorkspace').then((module) => ({ default: module.PublicHospitalityProfile })))
const PublicHospitalityStaffProfile = lazy(() => import('./pages/hospitality/HospitalityStaffCards').then((module) => ({ default: module.PublicHospitalityStaffProfile })))
const HospitalityStaffEditLogin = lazy(() => import('./pages/hospitality/HospitalityStaffCards').then((module) => ({ default: module.HospitalityStaffEditLogin })))
const HospitalityStaffEditor = lazy(() => import('./pages/hospitality/HospitalityStaffCards').then((module) => ({ default: module.HospitalityStaffEditor })))
const PublicVenueCard = lazy(() => import('./pages/hospitality/HospitalityStaffCards').then((module) => ({ default: module.PublicVenueCard })))
const HospitalityKitchenDisplay = lazy(() => import('./pages/hospitality/HospitalityKitchenDisplay').then((module) => ({ default: module.HospitalityKitchenDisplay })))
const MigrationNeededPage = lazy(() => import('./pages/migration/MigrationNeededPage').then((module) => ({ default: module.MigrationNeededPage })))

const CardEditorPage = lazy(() =>
  import('./features/card-editor/CardEditorPage').then((module) => ({
    default: module.CardEditorPage,
  })),
)

function routeMatches(path: string, patterns: RegExp[]) {
  return patterns.some((pattern) => pattern.test(path))
}

const schoolDashboardRoutes = [
  /^\/dashboard\/organizations\/?$/,
  /^\/dashboard\/organizations\/\d+\/?$/,
  /^\/dashboard\/organizations\/\d+\/(?:members|bulk-upload|print|exports|reports|settings)\/?$/,
  /^\/dashboard\/organizations\/\d+\/members\/\d+\/credentials\/?$/,
  /^\/dashboard\/students\/?$/,
  /^\/dashboard\/teachers\/?$/,
  /^\/dashboard\/settings\/?$/,
  /^\/dashboard\/print\/?$/,
  /^\/dashboard\/qr-export\/?$/,
  /^\/dashboard\/bulk-upload\/?$/,
  /^\/dashboard\/student\/\d+\/credentials\/?$/,
]

const oldProjectRoutesNeedingMigration = [
  /^\/profile\/\d+\/?$/,
  /^\/dashboard\/create\/?$/,
  /^\/dashboard\/college_details\/\d+\/?$/,
  /^\/dashboard\/edit_college\/\d+\/?$/,
  /^\/dashboard\/add_college\/?$/,
  /^\/dashboard\/delete_college\/\d+\/?$/,
  /^\/dashboard\/delete\/\d+\/?$/,
  /^\/dashboard\/reset-password\/\d+\/?$/,
  /^\/dashboard\/students\/assign-usernames\/?$/,
  /^\/bulk-upload\/?$/,
  /^\/dashboard\/college\/\d+\/add_student\/?$/,
  /^\/ai-chat\/?$/,
]

function AppRoutes() {
  const path = window.location.pathname
  const vanityMatch = path.match(/^\/([a-z0-9-]+)\/dashboard(?:\/(.*?))?\/?$/i)

  if (path === '/dashboard/schools/' || path === '/dashboard/schools') {
    window.location.replace(`/dashboard/organizations/${window.location.search}`)
    return <BrandLoader label="Opening organizations…" />
  }

  if (vanityMatch) {
    const organization = window.__TAP2CONNECT_ORGANIZATION__
    const vanityParts = (vanityMatch[2] || '').split('/').filter(Boolean)
    const section = vanityParts[0] || 'overview'
    if (organization?.type === 'hospitality') {
      if (section === 'support') return <OrganizationSupportTickets />
      return section === 'settings' ? <HospitalitySettingsPage /> : <HospitalityWorkspace />
    }
    if (organization?.type === 'club') {
      if (section === 'members') return vanityParts[1] ? <ClubMemberProfilePage /> : <ClubMembersPage />
      if (section === 'profile-design') return <ClubProfileDesignPage />
      if (section === 'club-information' || section === 'settings') return <ClubInformationPage />
      return <ClubOverviewPage />
    }
    return <SchoolDashboardRouter />
  }

  if (path === '/' || path === '') {
    return <HomePage />
  }

  if (path === '/login/' || path === '/login') {
    return <LoginPage />
  }

  if (path === '/platform/login/' || path === '/platform/login') {
    return <LoginPage />
  }

  if (path === '/workspaces/' || path === '/workspaces') {
    return <WorkspaceChooser />
  }


  if (
    path === '/card-editor/'
    || path === '/card-editor'
    || path === '/dashboard/templates/'
    || path === '/dashboard/templates'
  ) {
    return <CardEditorPage />
  }

  if (/^\/p\/[^/]+\/edit-login\/?$/.test(path)) {
    return <ProfessionalEditLogin />
  }

  if (/^\/p\/[^/]+\/edit\/?$/.test(path)) {
    return <ProfessionalProfileEditor />
  }

  if (/^\/p\/[^/]+\/?$/.test(path)) {
    return <PublicProfessionalProfile />
  }

  if (path === '/connections/' || path === '/connections') {
    return <ProfessionalConnections />
  }

  if (path === '/dashboard/professional-cards/' || path === '/dashboard/professional-cards') {
    return <ProfessionalProfileList />
  }

  if (/^\/dashboard\/professional-cards\/(?:add|\d+\/edit)\/?$/.test(path)) {
    return <ProfessionalProfileEditor />
  }

  if (/^\/dashboard\/professional-cards\/\d+\/delete\/?$/.test(path)) {
    return <ProfessionalProfileDelete />
  }

  if (/^\/student\/\d+\/login\/?$/.test(path)) {
    return <StudentEditLogin />
  }

  if (/^\/student\/\d+\/manage\/?$/.test(path)) {
    return <StudentOwnerDashboard />
  }

  if (/^\/student\/edit\/\d+\/?$/.test(path) || /^\/dashboard\/edit\/\d+\/?$/.test(path)) {
    return <StudentEditor />
  }

  if (/^\/club-members\/\d+\/?$/.test(path)) {
    return <PublicClubMemberCard />
  }

  if (/^\/venue\/card\/[^/]+\/?$/.test(path)) return <PublicVenueCard />
  if (/^\/venue\/[^/]+\/kitchen\/[^/]+\/?$/.test(path)) return <HospitalityKitchenDisplay />
  if (/^\/venue\/[^/]+\/staff\/[^/]+\/edit-login\/?$/.test(path)) return <HospitalityStaffEditLogin />
  if (/^\/venue\/[^/]+\/staff\/[^/]+\/edit\/?$/.test(path)) return <HospitalityStaffEditor />
  if (/^\/venue\/[^/]+\/staff\/[^/]+\/?$/.test(path)) return <PublicHospitalityStaffProfile />
  if (/^\/venue\/[^/]+\/?$/.test(path)) {
    return <PublicHospitalityProfile />
  }

  if (/^\/student\/\d+(?:\/contact-card)?\/?$/.test(path)) {
    return <PublicStudentCard />
  }

  if (path === '/dashboard/' || path === '/dashboard') {
    return <DashboardHome />
  }

  if (/^\/dashboard\/settings(?:\/staff-access)?\/?$/.test(path)) {
    return <PlatformSettings />
  }

  if (path === '/dashboard/activity/' || path === '/dashboard/activity') {
    return <PlatformActivity />
  }

  if (path === '/dashboard/tickets/' || path === '/dashboard/tickets') {
    return <PlatformTickets />
  }

  if (/^\/dashboard\/organizations\/\d+\/support\/?$/.test(path)) {
    return <OrganizationSupportTickets />
  }

  if (path === '/dashboard/reports/' || path === '/dashboard/reports') {
    return <PlatformReports />
  }

  if (path === '/dashboard/card-operations/' || path === '/dashboard/card-operations') {
    return <CardOperations />
  }


  if (/^\/dashboard\/organizations\/\d+\/club\/?$/.test(path)) return <ClubOverviewPage />
  if (/^\/dashboard\/organizations\/\d+\/club\/members\/?$/.test(path)) return <ClubMembersPage />
  if (/^\/dashboard\/organizations\/\d+\/club\/profile-design\/?$/.test(path)) return <ClubProfileDesignPage />
  if (/^\/dashboard\/organizations\/\d+\/club\/club-information\/?$/.test(path)) return <ClubInformationPage />
  if (/^\/dashboard\/organizations\/\d+\/club\/members\/\d+\/?$/.test(path)) return <ClubMemberProfilePage />
  if (/^\/dashboard\/organizations\/\d+\/club\/settings\/?$/.test(path)) return <ClubInformationPage />
  if (/^\/dashboard\/organizations\/\d+\/hospitality\/?$/.test(path)) return <HospitalityWorkspace />

  if (routeMatches(path, schoolDashboardRoutes)) {
    return <SchoolDashboardRouter />
  }

  if (routeMatches(path, oldProjectRoutesNeedingMigration)) {
    return <MigrationNeededPage />
  }

  if (
    path.startsWith('/dashboard/')
    || path.startsWith('/student/')
    || path.startsWith('/profile/')
    || path.startsWith('/p/')
  ) {
    return <MigrationNeededPage />
  }

  return <MigrationNeededPage title="Route not found in React" />
}

const staleChunkReloadKey = 'tap2connect-stale-chunk-reload'
const staleChunkRetryWindowMs = 30_000

class RouteErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('The page could not be loaded.', error, info)
    const isStaleChunk = /failed to fetch dynamically imported module|importing a module script failed|loading chunk/i.test(error.message)
    const previousReload = Number(sessionStorage.getItem(staleChunkReloadKey))
    if (isStaleChunk && (!Number.isFinite(previousReload) || Date.now() - previousReload > staleChunkRetryWindowMs)) {
      sessionStorage.setItem(staleChunkReloadKey, String(Date.now()))
      window.location.reload()
    }
  }

  render() {
    if (this.state.hasError) {
      return <div className="route-error-screen" role="alert"><strong>Tap2Connect</strong><h1>We couldn’t open this page.</h1><button type="button" onClick={() => { sessionStorage.removeItem(staleChunkReloadKey); window.location.reload() }}>Try again</button></div>
    }
    return this.props.children
  }
}

function App() {
  const [, rerender] = useState(0)
  useEffect(() => { const onPopState = () => rerender((value) => value + 1); window.addEventListener('popstate', onPopState); return () => window.removeEventListener('popstate', onPopState) }, [])
  useEffect(() => {
    if (window.location.pathname !== '/') return
    let active = true
    apiFetch<{ authenticated: boolean; redirectPath?: string }>('/api/session/')
      .then((session) => {
        if (active && session.authenticated && session.redirectPath) window.location.replace(session.redirectPath)
      })
      .catch(() => {})
    return () => { active = false }
  }, [])
  useEffect(() => {
    const navigate = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = (event.target as Element | null)?.closest('a[href]') as HTMLAnchorElement | null
      if (!link || link.target || link.hasAttribute('download')) return
      const current = window.location.pathname.match(/^\/([a-z0-9-]+)\/dashboard(?:\/([^/]+))?\/?$/i)
      const destination = new URL(link.href, window.location.href)
      const next = destination.pathname.match(/^\/([a-z0-9-]+)\/dashboard(?:\/([^/]+))?\/?$/i)
      const sections = ['overview', 'profile', 'menu', 'feedback', 'staff', 'loyalty', 'members', 'orders', 'bills', 'inventory', 'analytics']
      if (window.__TAP2CONNECT_ORGANIZATION__?.type !== 'hospitality' || destination.origin !== window.location.origin || !current || !next || current[1] !== next[1] || !sections.includes(current[2] || 'overview') || !sections.includes(next[2] || 'overview')) return
      event.preventDefault()
      if (destination.href !== window.location.href) {
        window.history.pushState({}, '', destination.href)
        window.dispatchEvent(new PopStateEvent('popstate'))
      }
    }
    document.addEventListener('click', navigate)
    return () => document.removeEventListener('click', navigate)
  }, [])
  return (
    <RouteErrorBoundary><Suspense fallback={<div className="route-loading-screen"><BrandLoader label="Connecting…" /></div>}><AppRoutes /></Suspense></RouteErrorBoundary>
  )
}

export default App
