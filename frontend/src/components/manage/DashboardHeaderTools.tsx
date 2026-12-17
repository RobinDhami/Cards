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
}: {
  nav: ShellNavItem[]
  organizationId?: number
  enableSupport?: boolean
  canRaiseSupport?: boolean
}) {
  const [supportOpen, setSupportOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const supportHref = organizationId ? organizationWorkspaceHref(organizationId, 'support') : ''

  return (
    <div className="dashboard-header-tools">
      {enableSupport && supportHref ? (
        <div className="dashboard-support-control">
          <button ref={trigger} type="button" className="manage-icon-button inline-grid size-8 place-items-center rounded-md border border-(--manage-line) bg-(--manage-surface) text-(--manage-ink) cursor-pointer hover:border-(--t2c-theme-border-strong) hover:bg-(--manage-selected) hover:text-primary" aria-label="Support" title="Support" aria-expanded={supportOpen} onClick={() => setSupportOpen((open) => !open)}><Headphones size={17} /></button>
          {supportOpen ? <AnchoredPopover anchor={trigger} onClose={() => setSupportOpen(false)} width={184} className="dashboard-support-popover" label="Support options"><strong>Support</strong>{canRaiseSupport ? <a className="dashboard-support-action is-primary" href={`${supportHref}?new=1`}><Plus size={15} />Raise ticket</a> : null}<a className="dashboard-support-action is-secondary" href={supportHref}><Ticket size={15} />View tickets</a></AnchoredPopover> : null}
        </div>
      ) : null}
    </div>
  )
}
