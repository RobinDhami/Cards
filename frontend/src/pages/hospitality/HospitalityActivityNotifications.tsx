import { useRef, useState } from 'react'
import Bell from 'lucide-react/dist/esm/icons/bell.js'
import Clock3 from 'lucide-react/dist/esm/icons/clock-3.js'
import { apiFetch, displayError } from '../../lib/api'
import { AnchoredPopover } from '../../components/manage/AnchoredPopover'
import './HospitalityActivityNotifications.css'

type Activity = { id: number; type: string; summary: string; actor: string; createdAt: string }

function activityTime(value: string) {
  const elapsed = Date.now() - new Date(value).getTime()
  const minutes = Math.max(1, Math.floor(elapsed / 60_000))
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

export function HospitalityActivityNotifications({ organizationId, menuItem = false }: { organizationId: number; menuItem?: boolean }) {
  const [open, setOpen] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [rows, setRows] = useState<Activity[]>([])
  const [error, setError] = useState('')
  const trigger = useRef<HTMLButtonElement>(null)

  async function toggle() {
    const next = !open
    setOpen(next)
    if (!next || loaded) return
    try {
      const result = await apiFetch<{ activity: Activity[] }>(`/api/organizations/${organizationId}/venue/activity/`)
      setRows(result.activity.slice(0, 6))
      setLoaded(true)
    } catch (reason) {
      setError(displayError(reason))
    }
  }

  return <div className="hospitality-notification-control">
    <button ref={trigger} className={`manage-icon-button inline-flex items-center ${menuItem ? 'min-h-10 w-full justify-start gap-3 rounded-xl border-0 px-3 text-left text-sm font-medium' : 'size-8 justify-center rounded-md border'} border-(--manage-line) bg-(--manage-surface) text-(--manage-ink) cursor-pointer hover:border-(--t2c-theme-border-strong) hover:bg-(--manage-selected) hover:text-primary`} type="button" title="Recent activity" aria-label="Recent activity" aria-expanded={open} onClick={() => void toggle()}><Bell size={17} />{menuItem ? <span>Recent activity</span> : null}</button>
    {open ? <AnchoredPopover anchor={trigger} onClose={() => setOpen(false)} width={340} className="hospitality-notification-popover" label="Recent activity notifications">
      <header><strong>Recent activity</strong></header>
      <div className="hospitality-notification-list">
        {error ? <p>{error}</p> : null}
        {!loaded && !error ? <p>Loading activity…</p> : null}
        {loaded && rows.length === 0 ? <p>No activity yet.</p> : null}
        {rows.map((row) => <article key={row.id}><span><Clock3 size={14} /></span><div><strong>{row.summary}</strong><small>{row.actor} · {activityTime(row.createdAt)}</small></div></article>)}
      </div>
    </AnchoredPopover> : null}
  </div>
}
