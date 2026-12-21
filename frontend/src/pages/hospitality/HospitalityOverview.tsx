import { useCallback, useEffect, useMemo, useState } from 'react'
import BellRing from 'lucide-react/dist/esm/icons/bell-ring.js'
import ChevronRight from 'lucide-react/dist/esm/icons/chevron-right.js'
import Clock3 from 'lucide-react/dist/esm/icons/clock-3.js'
import Plus from 'lucide-react/dist/esm/icons/plus.js'
import ReceiptText from 'lucide-react/dist/esm/icons/receipt-text.js'
import RefreshCw from 'lucide-react/dist/esm/icons/refresh-cw.js'
import Store from 'lucide-react/dist/esm/icons/store.js'
import Utensils from 'lucide-react/dist/esm/icons/utensils.js'
import { apiFetch, displayError } from '../../lib/api'
import { organizationWorkspaceHref } from '../../lib/organizationRoute'

type Feedback = { id: number; rating: number; comment: string; status: string; created_at: string }

export type HospitalityOverviewData = {
  days: number
  metrics: { profileViews: number; menuOpens: number; googleReviewClicks: number; feedbackSubmissions: number }
  previousMetrics: { profileViews: number; menuOpens: number; googleReviewClicks: number; feedbackSubmissions: number }
  dailyVisits: Array<{ date: string; count: number }>
  recentFeedback: Feedback[]
  setup: Array<{ key: string; label: string; complete: boolean }>
  readiness: { profileReady: boolean; menuItemCount: number; feedbackEnabled: boolean }
  organizations: Array<{ id: number; name: string }>
  trackingNotes: { profileViews: string; googleReviewClicks: string }
  enabledModules?: string[]
  loyaltyMetrics?: { activeMembers: number; activityCount: number; earnedCount: number; redeemedCount: number } | null
}

type OrderItem = { id?: number; name: string; quantity: number }
type Order = {
  id: number
  number: number
  table: string
  status: string
  finalTotal: string
  paymentStatus: string
  createdAt: string
  items: OrderItem[]
}
type Table = {
  id: number
  name: string
  session?: { publicIdentifier: string; expiresAt: string } | null
}
type WaiterCall = { id: number; table: string; note: string; createdAt: string }
type OperationsData = { orders: Order[]; tables: Table[]; waiterCalls: WaiterCall[] }
type OverviewView = 'orders' | 'tables'

const activeStatuses = new Set(['new', 'accepted', 'preparing', 'ready'])
const excludedStatuses = new Set(['cancelled', 'expired'])
const statusLabels: Record<string, string> = {
  new: 'New',
  accepted: 'Accepted',
  preparing: 'Preparing',
  ready: 'Ready',
  completed: 'Served',
}

function isToday(value: string) {
  const date = new Date(value)
  const now = new Date()
  return date.getFullYear() === now.getFullYear()
    && date.getMonth() === now.getMonth()
    && date.getDate() === now.getDate()
}

function minutesAgo(value: string) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60000))
  if (minutes < 1) return 'Now'
  if (minutes < 60) return `${minutes} min`
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`
}

function money(value: number) {
  return `NPR ${Math.round(value).toLocaleString()}`
}

export function HospitalityOverview({ organizationId, organizationName }: {
  organizationId: number
  publicIdentifier: string
  organizationName: string
  days: number
  onDaysChange: (days: number) => void
  data: HospitalityOverviewData | null
  loading: boolean
  error: string
  onRetry: () => void
}) {
  const [operations, setOperations] = useState<OperationsData | null>(null)
  const [view, setView] = useState<OverviewView>('orders')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadOperations = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await apiFetch<OperationsData>(`/api/organizations/${organizationId}/venue/orders/`)
      setOperations(response)
    } catch (reason) {
      setError(displayError(reason))
    } finally {
      setLoading(false)
    }
  }, [organizationId])

  useEffect(() => {
    void loadOperations()
    const timer = window.setInterval(() => void loadOperations(), 30000)
    return () => window.clearInterval(timer)
  }, [loadOperations])

  const summary = useMemo(() => {
    const orders = operations?.orders ?? []
    const todaysOrders = orders.filter((order) => isToday(order.createdAt) && !excludedStatuses.has(order.status))
    const paidOrders = todaysOrders.filter((order) => order.paymentStatus === 'paid')
    const sales = paidOrders.reduce((total, order) => total + Number(order.finalTotal || 0), 0)
    const liveOrders = orders.filter((order) => activeStatuses.has(order.status))
    const openBills = orders.filter((order) => !excludedStatuses.has(order.status) && order.paymentStatus !== 'paid').length
    return {
      todaysOrders,
      sales,
      average: paidOrders.length ? sales / paidOrders.length : 0,
      liveOrders,
      openBills,
      ready: liveOrders.filter((order) => order.status === 'ready').length,
      openTables: (operations?.tables ?? []).filter((table) => table.session).length,
    }
  }, [operations])

  const ordersHref = organizationWorkspaceHref(organizationId, 'orders')
  const topWaiterCall = operations?.waiterCalls?.[0]

  return (
    <div className="grid min-w-0 gap-3 text-(--manage-ink)">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h2 className="m-0 type-card-title! text-(--manage-ink)!">{organizationName}</h2>
          <p className="mt-1 mb-0 type-caption! text-(--manage-muted)!">Today&apos;s caf&eacute; operations</p>
        </div>
        <button type="button" onClick={() => void loadOperations()} disabled={loading} className="grid size-9 place-items-center rounded-lg border border-(--manage-line) bg-(--manage-surface) text-(--manage-muted) disabled:opacity-50" aria-label="Refresh overview">
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
        </button>
      </header>

      {error ? <div className="flex items-center justify-between gap-3 rounded-lg border border-danger-soft bg-danger-soft p-3 type-supporting! text-danger" role="alert">{error}<button type="button" className="type-label!" onClick={() => void loadOperations()}>Retry</button></div> : null}

      <section className="grid gap-3 rounded-xl border border-(--manage-line) bg-(--manage-surface) p-4 md:grid-cols-[minmax(0,1.4fr)_minmax(260px,1fr)]">
        <div className="min-w-0 md:border-r md:border-(--manage-line) md:pr-4">
          <span className="type-supporting! text-(--manage-muted)!">Today&apos;s sales</span>
          <strong className="mt-1 block text-2xl font-semibold tabular-nums text-(--manage-ink)">{money(summary.sales)}</strong>
          <small className="mt-1 block type-caption! text-(--manage-muted)!">Paid orders today</small>
        </div>
        <div className="grid grid-cols-2 gap-3 border-t border-(--manage-line) pt-3 md:border-t-0 md:pt-0">
          <div><strong className="block type-card-title! tabular-nums">{summary.todaysOrders.length}</strong><span className="type-caption! text-(--manage-muted)!">Orders</span></div>
          <div><strong className="block type-card-title! tabular-nums">{money(summary.average)}</strong><span className="type-caption! text-(--manage-muted)!">Average order</span></div>
        </div>
      </section>

      <section>
        <h2 className="mb-2 mt-0 type-label! text-(--manage-ink)!">Operations</h2>
        <div className="grid grid-cols-3 overflow-hidden rounded-xl border border-(--manage-line) bg-(--manage-surface)">
          <article className="flex min-w-0 items-center gap-2 border-r border-(--manage-line) p-3"><Store className="shrink-0 text-(--manage-accent)" size={18} /><span className="min-w-0"><strong className="block type-supporting! tabular-nums">{summary.openTables}/{operations?.tables.length ?? 0}</strong><small className="block truncate type-caption! text-(--manage-muted)!">Tables open</small></span></article>
          <article className="flex min-w-0 items-center gap-2 border-r border-(--manage-line) p-3"><ReceiptText className="shrink-0 text-(--manage-accent)" size={18} /><span className="min-w-0"><strong className="block type-supporting! tabular-nums">{summary.openBills}</strong><small className="block truncate type-caption! text-(--manage-muted)!">Open bills</small></span></article>
          <article className="flex min-w-0 items-center gap-2 p-3"><Utensils className="shrink-0 text-emerald-500" size={18} /><span className="min-w-0"><strong className="block type-supporting! tabular-nums">{summary.ready}</strong><small className="block truncate type-caption! text-(--manage-muted)!">Ready</small></span></article>
        </div>
      </section>

      {topWaiterCall ? <section>
        <h2 className="mb-2 mt-0 type-label! text-(--manage-ink)!">Needs attention</h2>
        <a href={ordersHref} className="grid min-h-14 grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-3 rounded-xl border border-amber-500/70 bg-amber-500/10 px-3 text-inherit no-underline">
          <BellRing className="text-amber-500" size={18} /><span className="truncate type-supporting! font-medium">{topWaiterCall.table} requested a waiter{topWaiterCall.note ? ` \u00b7 ${topWaiterCall.note}` : ''}</span><time className="type-caption! text-(--manage-muted)!" dateTime={topWaiterCall.createdAt}>{minutesAgo(topWaiterCall.createdAt)}</time><ChevronRight size={17} />
        </a>
      </section> : null}

      <section className="overflow-hidden rounded-xl border border-(--manage-line) bg-(--manage-surface)">
        <nav className="grid grid-cols-2 border-b border-(--manage-line) p-1" aria-label="Overview details">
          <button type="button" onClick={() => setView('orders')} className={`min-h-10 rounded-lg border-0 type-label! ${view === 'orders' ? 'bg-(--manage-accent) text-white' : 'bg-transparent text-(--manage-muted)'}`}>Live orders <span className="ml-1 tabular-nums">{summary.liveOrders.length}</span></button>
          <button type="button" onClick={() => setView('tables')} className={`min-h-10 rounded-lg border-0 type-label! ${view === 'tables' ? 'bg-(--manage-accent) text-white' : 'bg-transparent text-(--manage-muted)'}`}>Tables <span className="ml-1 tabular-nums">{summary.openTables}/{operations?.tables.length ?? 0}</span></button>
        </nav>

        {view === 'orders' ? <div className="divide-y divide-(--manage-line)">
          {summary.liveOrders.slice(0, 4).map((order) => <a key={order.id} href={ordersHref} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 p-3 text-inherit no-underline hover:bg-black/3 dark:hover:bg-white/3">
            <div className="min-w-0"><strong className="block truncate type-supporting!">#{order.number} \u00b7 {order.table || 'Takeaway'}</strong><span className="mt-1 flex items-center gap-2 type-caption! text-(--manage-muted)!"><Clock3 size={14} />{minutesAgo(order.createdAt)} <span>\u00b7</span> {order.items.reduce((count, item) => count + item.quantity, 0)} items</span></div>
            <div className="text-right"><strong className="block type-supporting! tabular-nums">{money(Number(order.finalTotal || 0))}</strong><span className={`mt-1 inline-block rounded-full px-2 py-1 type-caption! ${order.status === 'ready' ? 'bg-emerald-500/15 text-emerald-500' : order.status === 'new' ? 'bg-amber-500/15 text-amber-500' : 'bg-blue-500/15 text-blue-500'}`}>{statusLabels[order.status] ?? order.status}</span></div>
          </a>)}
          {!summary.liveOrders.length ? <div className="grid min-h-28 place-items-center p-4 text-center type-supporting! text-(--manage-muted)!">No active orders right now.</div> : null}
        </div> : <div className="divide-y divide-(--manage-line)">
          {(operations?.tables ?? []).slice(0, 6).map((table) => <a key={table.id} href={ordersHref} className="flex min-h-14 items-center justify-between gap-3 px-3 text-inherit no-underline hover:bg-black/3 dark:hover:bg-white/3"><strong className="type-supporting!">{table.name}</strong><span className={`rounded-full px-2 py-1 type-caption! ${table.session ? 'bg-blue-500/15 text-blue-500' : 'bg-emerald-500/15 text-emerald-500'}`}>{table.session ? 'Open' : 'Available'}</span></a>)}
          {!operations?.tables.length ? <div className="grid min-h-28 place-items-center p-4 text-center type-supporting! text-(--manage-muted)!">No tables have been created.</div> : null}
        </div>}

        <footer className="flex items-center justify-between gap-3 border-t border-(--manage-line) p-3">
          <a href={ordersHref} className="inline-flex items-center gap-1 type-label! text-(--manage-accent) no-underline">View all {view}<ChevronRight size={16} /></a>
          <a href={ordersHref} className="inline-flex min-h-9 items-center gap-2 rounded-lg bg-(--manage-accent) px-3 type-label! text-white no-underline"><Plus size={16} />Take order</a>
        </footer>
      </section>
    </div>
  )
}

