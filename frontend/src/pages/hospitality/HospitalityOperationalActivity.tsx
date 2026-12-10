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
  return <section className="operational-activity"><header className="operational-activity__intro manage-card"><span><ClipboardList size={21} /></span><div><h2>Business activity</h2><p>Changes and operational actions are recorded here.</p></div></header>{error ? <div className="manage-alert" role="alert"><span>{error}</span><button type="button" className={`manage-button ${workspaceStyleManageButton}`} onClick={() => void load()}>Try again</button></div> : null}<div className="operational-activity__list manage-card">{loading ? <p role="status">Loading activity…</p> : rows.length ? rows.map((row) => <article key={row.id}><i>{row.type.replaceAll('_', ' ')}</i><div><strong>{row.summary}</strong><span>{row.actor} · {new Date(row.createdAt).toLocaleString()}</span></div></article>) : <p>No activity yet. Actions such as orders, payments, and staff changes will appear here.</p>}</div></section>
}
