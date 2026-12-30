import { useRef, useState } from 'react'
import Headphones from 'lucide-react/dist/esm/icons/headphones.js'
import Plus from 'lucide-react/dist/esm/icons/plus.js'
import Ticket from 'lucide-react/dist/esm/icons/ticket.js'
import type { ShellNavItem } from './ManageShell'
import { organizationWorkspaceHref } from '../../lib/organizationRoute'
import { AnchoredPopover } from './AnchoredPopover'
import './DashboardHeaderTools.css'

export function DashboardHeaderTools({
  nav: _nav,
  organizationId,
  enableSupport = false,
  canRaiseSupport = true,
  menuItem = false,
}: {
  nav: ShellNavItem[]
  organizationId?: number
  enableSupport?: boolean
  canRaiseSupport?: boolean
  menuItem?: boolean
}) {
  const [supportOpen, setSupportOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const supportHref = organizationId ? organizationWorkspaceHref(organizationId, 'support') : ''

  return (
    <div className={`dashboard-header-tools ${menuItem ? 'flex-col items-stretch gap-1' : ''}`}>
      {enableSupport && supportHref ? menuItem ? <>
        {canRaiseSupport ? <a className="manage-icon-button inline-flex min-h-10 w-full items-center justify-start gap-3 rounded-xl border-0 px-3 text-left text-sm font-medium text-(--manage-ink) no-underline hover:bg-(--manage-selected)" href={`${supportHref}?new=1`}><Plus size={17} />Raise support ticket</a> : null}
        <a className="manage-icon-button inline-flex min-h-10 w-full items-center justify-start gap-3 rounded-xl border-0 px-3 text-left text-sm font-medium text-(--manage-ink) no-underline hover:bg-(--manage-selected)" href={supportHref}><Ticket size={17} />View support tickets</a>
      </> : (
        <div className="dashboard-support-control">
          <button ref={trigger} type="button" className={`manage-icon-button inline-flex items-center ${menuItem ? 'min-h-10 w-full justify-start gap-3 rounded-xl border-0 px-3 text-left text-sm font-medium' : 'size-8 justify-center rounded-md border'} border-(--manage-line) bg-(--manage-surface) text-(--manage-ink) cursor-pointer hover:border-(--t2c-theme-border-strong) hover:bg-(--manage-selected) hover:text-primary`} aria-label="Support" title="Support" aria-expanded={supportOpen} onClick={() => setSupportOpen((open) => !open)}><Headphones size={17} />{menuItem ? <span>Support</span> : null}</button>
          {supportOpen ? <AnchoredPopover anchor={trigger} onClose={() => setSupportOpen(false)} width={184} className="dashboard-support-popover" label="Support options"><strong>Support</strong>{canRaiseSupport ? <a className="dashboard-support-action is-primary" href={`${supportHref}?new=1`}><Plus size={15} />Raise ticket</a> : null}<a className="dashboard-support-action is-secondary" href={supportHref}><Ticket size={15} />View tickets</a></AnchoredPopover> : null}
        </div>
      ) : null}
    </div>
  )
}
