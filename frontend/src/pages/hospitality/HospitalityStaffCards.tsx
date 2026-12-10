import { useCallback, useEffect, useMemo, useState } from 'react'
import type React from 'react'
import type { FormEvent } from 'react'
import Contact from 'lucide-react/dist/esm/icons/contact.js'
import CreditCard from 'lucide-react/dist/esm/icons/credit-card.js'
import LinkIcon from 'lucide-react/dist/esm/icons/link.js'
import Pencil from 'lucide-react/dist/esm/icons/pencil.js'
import Plus from 'lucide-react/dist/esm/icons/plus.js'
import Search from 'lucide-react/dist/esm/icons/search.js'
import Trash2 from 'lucide-react/dist/esm/icons/trash-2.js'
import X from 'lucide-react/dist/esm/icons/x.js'
import { Field, SelectInput, TextArea, TextInput } from '../../components/manage/FormControls'
import { apiFetch, displayError, jsonBody } from '../../lib/api'
import './HospitalityStaffCards.css'

const workspaceStyleManageButton = "[.hospitality-feedback>&.is-primary]:[justify-content:center] [.hospitality-feedback>&.is-primary]:[background:#0b4bcb] [.hospitality-feedback>&.is-primary]:[color:#fff]"
const workspaceStyleHospitalityPublicState = "[min-height:100vh] [display:grid] [place-items:center]"

type StaffLink = { id?: number; link_type: string; label: string; value: string; display_order?: number; is_active?: boolean }
type AssignedCard = { assignmentId: number; cardId: number; label: string; isActive: boolean; nfcUrl: string }
type Staff = { id: number; publicIdentifier: string; name: string; position: string; phone?: string; address?: string; joiningDate?: string; shift?: string; identityType?: string; identityNumber?: string; bio: string; photo: string | null; isActive: boolean; displayOrder: number; links: StaffLink[]; publicUrl: string; assignedCard: AssignedCard | null; dashboardAccess?: { memberId: number; username: string; role: string; roleLabel: string; extraCapabilities: string[] } | null; hasEditorAccess?: boolean; editorUsername?: string; editLoginUrl?: string }
type Payload = { staff: Staff[]; availableCards: Array<{ id: number; label: string; status: string }>; summary: { staff: number; active: number; assigned: number } }
type Draft = { id?: number; name: string; position: string; phone: string; address: string; joining_date: string; shift: string; identity_type: string; identity_number: string; bio: string; is_active: boolean; links: StaffLink[]; photo: File | null; editor_username: string; editor_password: string }

const blankDraft: Draft = { name: '', position: '', phone: '', address: '', joining_date: '', shift: '', identity_type: '', identity_number: '', bio: '', is_active: true, links: [], photo: null, editor_username: '', editor_password: '' }
const linkLabels: Record<string, string> = { phone: 'Work phone', email: 'Work email', whatsapp: 'WhatsApp', website: 'Website', linkedin: 'LinkedIn', instagram: 'Instagram' }

function initials(name: string) { return name.split(/\s+/).slice(0, 2).map((part) => part[0] || '').join('').toUpperCase() }

export function HospitalityStaffCards({ organizationId }: { organizationId: number }) {
  const [data, setData] = useState<Payload | null>(null)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [drawer, setDrawer] = useState(false)
  const [draft, setDraft] = useState<Draft>(blankDraft)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)
  const [originalEditorUsername, setOriginalEditorUsername] = useState('')

  const load = useCallback(async () => {
    try {
      const payload = await apiFetch<Payload>(`/api/organizations/${organizationId}/venue/staff-cards/`)
      setData(payload)
    } catch (reason) { setError(displayError(reason)) }
  }, [organizationId])
  useEffect(() => { void load() }, [load])

  const filtered = useMemo(() => (data?.staff || []).filter((item) => {
    const match = `${item.name} ${item.position} ${item.phone || ''} ${item.shift || ''}`.toLowerCase().includes(query.trim().toLowerCase())
    return match && (status === 'all' || (status === 'active' ? item.isActive : !item.isActive))
  }), [data, query, status])

  function editStaff(staff?: Staff) {
    setOriginalEditorUsername(staff?.editorUsername || '')
    setDraft(staff ? { id: staff.id, name: staff.name, position: staff.position, phone: staff.phone || '', address: staff.address || '', joining_date: staff.joiningDate || '', shift: staff.shift || '', identity_type: staff.identityType || '', identity_number: staff.identityNumber || '', bio: staff.bio, is_active: staff.isActive, links: staff.links.map((link) => ({ ...link })), photo: null, editor_username: staff.editorUsername || '', editor_password: '' } : { ...blankDraft, links: [] })
    setDrawer(true); setError('')
  }
  useEffect(() => {
    if (!data || new URLSearchParams(window.location.search).get('action') !== 'add-staff') return
    setDraft({ ...blankDraft, links: [] })
    setDrawer(true)
    window.history.replaceState({}, '', `${window.location.pathname}?tab=staff`)
  }, [data])
  async function saveStaff(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError(''); setNotice('')
    try {
      const body = new FormData(); body.append('action', draft.id ? 'update_staff' : 'create_staff')
      if (draft.id) body.append('id', String(draft.id))
      body.append('name', draft.name); body.append('position', draft.position); body.append('phone', draft.phone); body.append('address', draft.address); body.append('joining_date', draft.joining_date); body.append('shift', draft.shift); body.append('identity_type', draft.identity_type); body.append('identity_number', draft.identity_number); body.append('bio', draft.bio); body.append('is_active', String(draft.is_active)); body.append('links', JSON.stringify(draft.links))
      const loginChanged = !draft.id || draft.editor_username !== originalEditorUsername || Boolean(draft.editor_password)
      if (loginChanged) { body.append('update_editor_login', '1'); body.append('editor_username', draft.editor_username); body.append('editor_password', draft.editor_password) }
      if (draft.photo) body.append('photo', draft.photo)
      await apiFetch(`/api/organizations/${organizationId}/venue/staff-cards/`, { method: 'POST', body })
      setDrawer(false); setNotice(draft.id ? 'Staff profile updated.' : 'Staff profile created.'); await load()
    } catch (reason) { setError(displayError(reason)) } finally { setSaving(false) }
  }
  async function assignCard(targetId: number, cardId: number) {
    if (!cardId) return
    try { await apiFetch(`/api/organizations/${organizationId}/venue/staff-cards/`, { method: 'POST', body: jsonBody({ action: 'assign_card', target_type: 'staff', target_id: targetId, card_id: cardId }) }); setNotice('Card assigned.'); await load() }
    catch (reason) { setError(displayError(reason)) }
  }
  async function deleteStaff(staff: Staff) {
    if (!window.confirm(`Delete ${staff.name}'s employee record? This removes the employee profile, contact details, and assigned card link.`)) return
    try {
      await apiFetch(`/api/organizations/${organizationId}/venue/staff-cards/`, { method: 'POST', body: jsonBody({ action: 'delete_staff', id: staff.id }) })
      setNotice('Employee record deleted.')
      await load()
    } catch (reason) { setError(displayError(reason)) }
  }
  async function unassign(assignmentId: number) {
    try { await apiFetch(`/api/organizations/${organizationId}/venue/staff-cards/`, { method: 'DELETE', body: jsonBody({ assignment_id: assignmentId }) }); setNotice('Card unassigned.'); await load() }
    catch (reason) { setError(displayError(reason)) }
  }
  if (!data) return <div className="manage-state">{error || 'Loading employees…'}</div>
  return <div className="hospitality-staff-page">
    {error ? <div className="manage-alert" role="alert">{error}</div> : null}
    {notice ? <div className="manage-alert is-success" role="status">{notice}</div> : null}
    <div className="hospitality-employee-header">
      <p><strong>{data.summary.staff}</strong> employees <span>·</span> <strong>{data.summary.active}</strong> active <span>·</span> <strong>{data.summary.assigned}</strong> cards assigned</p>
      <button className={`manage-button is-primary ${workspaceStyleManageButton}`} type="button" onClick={() => editStaff()}><Plus size={16} /> Add employee</button>
    </div>
    <div className="hospitality-staff-layout no-preview">
      <section className="hospitality-staff-table-card">
        <div className="hospitality-staff-toolbar"><label><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by employee, role, phone or shift…" /></label><SelectInput aria-label="Employee status" value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">All employees</option><option value="active">Active</option><option value="inactive">Inactive</option></SelectInput></div>
        <div className="hospitality-staff-table-head"><span>Employee</span><span>Role</span><span>Shift</span><span>Contact</span><span>Action</span></div>
        {filtered.map((staff) => <article className="hospitality-staff-row" key={staff.id}>
          <div className="hospitality-staff-person">{staff.photo ? <img src={staff.photo} alt="" /> : <span>{initials(staff.name)}</span>}<div><strong>{staff.name}</strong><small>{staff.dashboardAccess ? `Access: ${staff.dashboardAccess.roleLabel}` : staff.isActive ? 'No system access' : 'Inactive'}</small></div></div><span>{staff.position || '—'}</span><span>{staff.shift || '—'}</span><span>{staff.phone || '—'}</span>
          <div className="hospitality-staff-actions"><button type="button" aria-label={`Edit ${staff.name}`} title="Edit employee" onClick={(event) => { event.stopPropagation(); editStaff(staff) }}><Pencil size={14} aria-hidden="true" /></button><button type="button" className="is-danger" aria-label={`Delete ${staff.name}`} title="Delete employee" onClick={(event) => { event.stopPropagation(); void deleteStaff(staff) }}><Trash2 size={14} aria-hidden="true" /></button></div>
          <div className="hospitality-card-assignment" onClick={(event) => event.stopPropagation()}>{staff.assignedCard ? <button type="button" onClick={() => void unassign(staff.assignedCard!.assignmentId)}>Unassign {staff.assignedCard.label}</button> : data.availableCards.length ? <SelectInput aria-label={`Assign a card to ${staff.name}`} value="" onChange={(event) => void assignCard(staff.id, Number(event.target.value))}><option value="">Assign card…</option>{data.availableCards.map((card) => <option key={card.id} value={card.id}>{card.label}</option>)}</SelectInput> : null}</div>
        </article>)}
        {!filtered.length ? <div className="hospitality-staff-empty"><Contact size={24} /><strong>No employees found</strong><p>Add an employee or change the search filters.</p></div> : null}
      </section>
    </div>
    {drawer ? <><button className="hospitality-staff-drawer-backdrop" type="button" aria-label="Close employee editor" onClick={() => setDrawer(false)} /><aside className="hospitality-staff-drawer" aria-label={draft.id ? 'Edit employee' : 'Add employee'}><header><div><h2>{draft.id ? 'Edit employee' : 'Add employee'}</h2><p>Employee records are private. System access is managed separately in Settings → Staff & access.</p></div><button type="button" onClick={() => setDrawer(false)} aria-label="Close"><X size={20} /></button></header><form onSubmit={(event) => void saveStaff(event)}><div className="hospitality-staff-fields"><Field label="Full name"><TextInput required value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></Field><Field label="Role"><TextInput value={draft.position} onChange={(event) => setDraft({ ...draft, position: event.target.value })} placeholder="Waiter, Barista, Chef…" /></Field><Field label="Phone number"><TextInput value={draft.phone} onChange={(event) => setDraft({ ...draft, phone: event.target.value })} /></Field><Field label="Address"><TextArea value={draft.address} onChange={(event) => setDraft({ ...draft, address: event.target.value })} maxLength={1000} /></Field><Field label="Joining date"><TextInput type="date" value={draft.joining_date} onChange={(event) => setDraft({ ...draft, joining_date: event.target.value })} /></Field><Field label="Shift"><TextInput value={draft.shift} onChange={(event) => setDraft({ ...draft, shift: event.target.value })} placeholder="Morning, evening, split…" /></Field><div className="hospitality-employee-identity"><Field label="Identity document"><SelectInput value={draft.identity_type} onChange={(event) => setDraft({ ...draft, identity_type: event.target.value })}><option value="">Not added</option><option value="citizenship">Citizenship</option><option value="nid">National ID</option><option value="passport">Passport</option></SelectInput></Field><Field label="Document number"><TextInput value={draft.identity_number} onChange={(event) => setDraft({ ...draft, identity_number: event.target.value })} /></Field></div><Field label="Profile photo"><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setDraft({ ...draft, photo: event.target.files?.[0] || null })} /></Field>
          <section className="hospitality-staff-editor-access"><strong>Employee profile login</strong><small>Optional. This is only for the employee’s own profile page, not café dashboard access.</small><Field label="Username"><TextInput value={draft.editor_username} onChange={(event) => setDraft({ ...draft, editor_username: event.target.value })} placeholder="e.g. asha.staff" /></Field><Field label={draft.id ? 'Reset password (leave blank to keep current)' : 'Password'}><TextInput type="password" value={draft.editor_password} onChange={(event) => setDraft({ ...draft, editor_password: event.target.value })} placeholder={draft.id ? 'Enter a new password to reset it' : 'Required when enabling login'} /></Field></section>
          <div className="hospitality-staff-links"><header><div><strong>Approved public contact links</strong><small>Only business-safe contact channels are supported.</small></div><button type="button" onClick={() => setDraft({ ...draft, links: [...draft.links, { link_type: 'phone', label: 'Work phone', value: '', is_active: true }] })}><Plus size={14} /> Add link</button></header>{draft.links.map((link, index) => <div key={index}><SelectInput aria-label="Contact type" value={link.link_type} onChange={(event) => { const links = [...draft.links]; links[index] = { ...link, link_type: event.target.value, label: linkLabels[event.target.value] }; setDraft({ ...draft, links }) }}>{Object.entries(linkLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</SelectInput><TextInput aria-label="Public contact value" required value={link.value} onChange={(event) => { const links = [...draft.links]; links[index] = { ...link, value: event.target.value }; setDraft({ ...draft, links }) }} /><button type="button" aria-label="Remove contact link" onClick={() => setDraft({ ...draft, links: draft.links.filter((_, itemIndex) => itemIndex !== index) })}><X size={15} /></button></div>)}</div>
          <label className="hospitality-staff-active"><input type="checkbox" checked={draft.is_active} onChange={(event) => setDraft({ ...draft, is_active: event.target.checked })} /><span><strong>Active employee</strong><small>Keep the record for reporting even when an employee is no longer active.</small></span></label>
        </div><footer><button className={`manage-button ${workspaceStyleManageButton}`} type="button" onClick={() => setDrawer(false)}>Cancel</button><button className={`manage-button is-primary ${workspaceStyleManageButton}`} disabled={saving}>{saving ? 'Saving…' : 'Save employee'}</button></footer></form></aside></> : null}
  </div>
}

type PublicStaffPayload = { organization: { name: string; logo: string | null; publicIdentifier: string }; branding: { primaryColor: string; secondaryColor: string; coverImage: string | null }; staff: Partial<Staff> & { name: string; isActive: boolean } }
export function PublicHospitalityStaffProfile() {
  const match = window.location.pathname.match(/^\/venue\/([^/]+)\/staff\/([^/]+)/)
  const venueIdentifier = match?.[1] || ''
  const staffIdentifier = match?.[2] || ''
  const [data, setData] = useState<PublicStaffPayload | null>(null)
  useEffect(() => { if (venueIdentifier && staffIdentifier) void apiFetch<PublicStaffPayload>(`/api/venue/${venueIdentifier}/staff/${staffIdentifier}/`).then(setData).catch(() => setData(null)) }, [staffIdentifier, venueIdentifier])
  if (!data) return <main className={`hospitality-public-state ${workspaceStyleHospitalityPublicState}`}>Loading staff profile…</main>
  if (!data.staff.isActive) return <main className="hospitality-inactive-card"><section>{data.organization.logo ? <img src={data.organization.logo} alt="" /> : null}<h1>{data.organization.name}</h1><h2>This staff profile is inactive</h2><p>Contact the business for current staff information.</p><a href={`/venue/${data.organization.publicIdentifier}/`}>View business profile</a></section></main>
  return <main className="hospitality-public-staff professional-staff-profile" style={{ '--staff-primary': data.branding.primaryColor } as React.CSSProperties}><header style={data.branding.coverImage ? { backgroundImage: `linear-gradient(#102644aa,#102644aa),url(${data.branding.coverImage})` } : undefined}><a href={`/venue/${data.organization.publicIdentifier}/`} className="staff-brand">{data.organization.logo ? <img src={data.organization.logo} alt="" /> : <span>{initials(data.organization.name)}</span>}<strong>{data.organization.name}</strong></a><a className="staff-edit-link" href={`/venue/${venueIdentifier}/staff/${staffIdentifier}/edit-login/`} title="Edit staff profile"><Pencil size={17} /></a></header><section><div className="staff-profile-photo">{data.staff.photo ? <img src={data.staff.photo} alt={data.staff.name} /> : <div>{initials(data.staff.name)}</div>}</div><p className="staff-profile-overline">{data.organization.name}</p><h1>{data.staff.name}</h1><p className="hospitality-public-staff-role">{data.staff.position || 'Team member'}</p>{data.staff.bio ? <p className="staff-profile-bio">{data.staff.bio}</p> : null}<div className="staff-profile-actions">{data.staff.links?.map((link) => { const href = link.link_type === 'email' ? `mailto:${link.value}` : link.link_type === 'phone' ? `tel:${link.value}` : link.link_type === 'whatsapp' ? `https://wa.me/${link.value.replace(/\D/g, '')}` : link.value; return <a key={link.id || link.value} href={href} target="_blank" rel="noreferrer"><LinkIcon size={16} />{link.label}</a> })}</div></section></main>
}

function staffPath() { const match = window.location.pathname.match(/^\/venue\/([^/]+)\/staff\/([^/]+)/); return { venue: match?.[1] || '', staff: match?.[2] || '' } }

export function HospitalityStaffEditLogin() {
  const { venue, staff } = staffPath(); const [meta, setMeta] = useState<{ staffName: string; organizationName: string; hasEditorAccess: boolean; authenticated: boolean; redirectPath: string } | null>(null); const [username, setUsername] = useState(''); const [password, setPassword] = useState(''); const [error, setError] = useState(''); const [saving, setSaving] = useState(false)
  useEffect(() => { void apiFetch<typeof meta>(`/api/venue/${venue}/staff/${staff}/edit-login/`).then(setMeta).catch(() => setMeta(null)) }, [staff, venue])
  async function submit(event: FormEvent) { event.preventDefault(); setSaving(true); setError(''); try { const result = await apiFetch<{ redirectPath: string }>(`/api/venue/${venue}/staff/${staff}/edit-login/`, { method: 'POST', body: jsonBody({ username, password }) }); window.location.assign(result.redirectPath) } catch (reason) { setError(displayError(reason)) } finally { setSaving(false) } }
  if (!meta) return <main className={`hospitality-public-state ${workspaceStyleHospitalityPublicState}`}>Loading profile access…</main>
  if (meta.authenticated) { window.location.replace(meta.redirectPath); return null }
  return <main className="staff-editor-shell"><form className="staff-editor-login" onSubmit={submit}><p>{meta.organizationName}</p><h1>Edit {meta.staffName}'s profile</h1>{meta.hasEditorAccess ? <><Field label="Username"><TextInput required value={username} onChange={(event) => setUsername(event.target.value)} /></Field><Field label="Password"><TextInput required type="password" value={password} onChange={(event) => setPassword(event.target.value)} /></Field>{error ? <div className="manage-alert" role="alert">{error}</div> : null}<button className={`manage-button is-primary ${workspaceStyleManageButton}`} disabled={saving}>{saving ? 'Signing in…' : 'Sign in to edit'}</button></> : <p className="staff-editor-note">The café has not enabled profile editing yet. Ask a manager to create your profile login.</p>}</form></main>
}

export function HospitalityStaffEditor() {
  const { venue, staff: identifier } = staffPath(); const [data, setData] = useState<{ organization: { name: string; logo: string | null; coverImage: string | null }; staff: Staff; locked: { position: string; message: string } } | null>(null); const [draft, setDraft] = useState({ name: '', bio: '', links: [] as StaffLink[], photo: null as File | null }); const [notice, setNotice] = useState(''); const [error, setError] = useState(''); const [saving, setSaving] = useState(false)
  const load = useCallback(async () => { try { const result = await apiFetch<typeof data>(`/api/venue/${venue}/staff/${identifier}/edit/`); setData(result); setDraft({ name: result!.staff.name, bio: result!.staff.bio, links: result!.staff.links, photo: null }) } catch (reason) { setError(displayError(reason)) } }, [identifier, venue])
  useEffect(() => { void load() }, [load])
  async function save(event: FormEvent) { event.preventDefault(); setSaving(true); setError(''); try { const body = new FormData(); body.append('name', draft.name); body.append('bio', draft.bio); body.append('links', JSON.stringify(draft.links)); if (draft.photo) body.append('photo', draft.photo); await apiFetch(`/api/venue/${venue}/staff/${identifier}/edit/`, { method: 'POST', body }); setNotice('Your profile changes were saved.'); await load() } catch (reason) { setError(displayError(reason)) } finally { setSaving(false) } }
  if (!data) return <main className={`hospitality-public-state ${workspaceStyleHospitalityPublicState}`}>{error || 'Loading your profile editor…'}</main>
  return <main className="staff-editor-shell"><form className="staff-editor-form" onSubmit={save}><div className="staff-editor-brand" style={data.organization.coverImage ? { backgroundImage: `linear-gradient(#102644aa,#102644aa),url(${data.organization.coverImage})` } : undefined}>{data.organization.logo ? <img src={data.organization.logo} alt="" /> : null}<span>{data.organization.name}</span></div><h1>Your professional profile</h1><p>Keep your public information accurate. Café branding and your role are managed by {data.organization.name}.</p><Field label="Full name"><TextInput required value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></Field><Field label="Role"><TextInput readOnly value={data.locked.position || 'Team member'} /><small>{data.locked.message}</small></Field><Field label="About you"><TextArea value={draft.bio} onChange={(event) => setDraft({ ...draft, bio: event.target.value })} maxLength={1000} /></Field><Field label="Profile photo"><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setDraft({ ...draft, photo: event.target.files?.[0] || null })} /></Field><div className="hospitality-staff-links"><header><div><strong>Public contact links</strong><small>Only add business-safe contact channels.</small></div><button type="button" onClick={() => setDraft({ ...draft, links: [...draft.links, { link_type: 'phone', label: 'Work phone', value: '', is_active: true }] })}><Plus size={14} /> Add link</button></header>{draft.links.map((link, index) => <div key={index}><SelectInput aria-label="Contact type" value={link.link_type} onChange={(event) => { const links = [...draft.links]; links[index] = { ...link, link_type: event.target.value, label: linkLabels[event.target.value] }; setDraft({ ...draft, links }) }}>{Object.entries(linkLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</SelectInput><TextInput aria-label="Contact value" required value={link.value} onChange={(event) => { const links = [...draft.links]; links[index] = { ...link, value: event.target.value }; setDraft({ ...draft, links }) }} /><button type="button" aria-label="Remove contact link" onClick={() => setDraft({ ...draft, links: draft.links.filter((_, current) => current !== index) })}><X size={15} /></button></div>)}</div>{error ? <div className="manage-alert" role="alert">{error}</div> : null}{notice ? <div className="manage-alert is-success">{notice}</div> : null}<button className={`manage-button is-primary ${workspaceStyleManageButton}`} disabled={saving}>{saving ? 'Saving…' : 'Save profile'}</button></form></main>
}

export function PublicVenueCard() {
  const identifier = window.location.pathname.match(/^\/venue\/card\/([^/]+)/)?.[1] || ''
  const [state, setState] = useState<{ active: boolean; destination: string; label: string; organization: { name: string; logo: string | null }; message: string } | null>(null)
  useEffect(() => { void apiFetch<typeof state>(`/api/venue/card/${identifier}/`).then((result) => { if (result?.active) window.location.replace(result.destination); else setState(result) }).catch(() => setState({ active: false, destination: '', label: '', organization: { name: 'Tap2Connect', logo: null }, message: 'This card is not assigned or is no longer available.' })) }, [identifier])
  return <main className="hospitality-inactive-card"><section>{state?.organization.logo ? <img src={state.organization.logo} alt="" /> : <CreditCard size={34} />}<h1>{state?.organization.name || 'Checking card…'}</h1><h2>{state ? 'Card inactive' : 'Opening profile…'}</h2><p>{state?.message || 'Please wait while we verify this card.'}</p></section></main>
}
