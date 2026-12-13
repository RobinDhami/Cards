import { useCallback, useEffect, useState } from 'react'
import ClipboardList from 'lucide-react/dist/esm/icons/clipboard-list.js'
import { apiFetch, displayError } from '../../lib/api'
import './HospitalityOperationalActivity.css'

const workspaceStyleManageButton = "[.hospitality-feedback>&.is-primary]:[justify-content:center] [.hospitality-feedback>&.is-primary]:[background:#0b4bcb] [.hospitality-feedback>&.is-primary]:[color:#fff]"

type Activity = { id: number; type: string; summary: string; actor: string; createdAt: string }

export function HospitalityOperationalActivity({ organizationId }: { organizationId: number }) {
  const [rows, setRows] = useState<Activity[]>([]); const [error, setError] = useState(''); const [loading, setLoading] = useState(true)
  const load = useCallback(async () => { setLoading(true); setError(''); try { const data = await apiFetch<{ activity: Activity[] }>(`/api/organizations/${organizationId}/venue/activity/`); setRows(data.activity) } catch (reason) { setError(displayError(reason)) } finally { setLoading(false) } }, [organizationId])
  useEffect(() => { void load() }, [load])
  return <section className="operational-activity"><header className="operational-activity__intro manage-card [border-width:0.5px] border-(--manage-line) rounded-md bg-(--manage-surface)"><span><ClipboardList size={21} /></span><div><h2>Business activity</h2><p>Changes and operational actions are recorded here.</p></div></header>{error ? <div className="manage-alert flex items-center justify-between gap-3 border border-red-200 rounded-md bg-red-50 p-3 text-red-800 text-xs [&.is-success]:border-emerald-200 [&.is-success]:bg-emerald-50 [&.is-success]:text-emerald-700 [&_.manage-button]:min-h-[30px] [&_.manage-button]:px-2.5 [&_.manage-button]:py-1.5 [&_.manage-button]:text-xs" role="alert"><span>{error}</span><button type="button" className={`manage-button  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton}`} onClick={() => void load()}>Try again</button></div> : null}<div className="operational-activity__list manage-card [border-width:0.5px] border-(--manage-line) rounded-md bg-(--manage-surface)">{loading ? null : rows.length ? rows.map((row) => <article key={row.id}><i>{row.type.replaceAll('_', ' ')}</i><div><strong>{row.summary}</strong><span>{row.actor} · {new Date(row.createdAt).toLocaleString()}</span></div></article>) : <p>No activity yet. Actions such as orders, payments, and staff changes will appear here.</p>}</div></section>
}
