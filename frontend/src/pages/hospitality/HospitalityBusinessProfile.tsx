import { formGridClass } from '../../components/manage/FormControls'
import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import Plus from 'lucide-react/dist/esm/icons/plus.js'
import Save from 'lucide-react/dist/esm/icons/save.js'
import Trash2 from 'lucide-react/dist/esm/icons/trash-2.js'
import X from 'lucide-react/dist/esm/icons/x.js'
import { SocialIcon } from '../../components/social/SocialIcon'
import { Field, SelectInput, TextArea, TextInput } from '../../components/manage/FormControls'
import { ImageAdjustInput } from '../../components/manage/ImageAdjustInput'
import { apiFetch, displayError } from '../../lib/api'
import { notify } from '../../lib/notices'
import type { Venue } from './HospitalityWorkspace'
import './HospitalityBusinessProfile.css'

const workspaceStyleManageButton = "[.hospitality-feedback>&.is-primary]:[justify-content:center] [.hospitality-feedback>&.is-primary]:[background:#0b4bcb] [.hospitality-feedback>&.is-primary]:[color:#fff]"

type ProfileTab = 'basic' | 'contact' | 'links' | 'appearance'
type Interval = { start: string; end: string }
type DaySchedule = { closed: boolean; intervals: Interval[] }
type Schedule = Record<string, DaySchedule>

const days = [
  ['monday', 'Monday'], ['tuesday', 'Tuesday'], ['wednesday', 'Wednesday'],
  ['thursday', 'Thursday'], ['friday', 'Friday'], ['saturday', 'Saturday'], ['sunday', 'Sunday'],
] as const
const countries = [['+977', 'Nepal +977'], ['+91', 'India +91'], ['+1', 'US/Canada +1'], ['+44', 'UK +44'], ['+971', 'UAE +971'], ['+61', 'Australia +61']]
const linkTypeOptions = [
  ['tiktok', 'TikTok'], ['youtube', 'YouTube'], ['website', 'Website'],
  ['email', 'Email'], ['whatsapp', 'WhatsApp'], ['facebook', 'Facebook'], ['instagram', 'Instagram'],
] as const

function completeSchedule(value: Venue['venue']['openingSchedule']): Schedule {
  return Object.fromEntries(days.map(([key]) => [key, value?.[key] || { closed: true, intervals: [] }]))
}

function splitPhone(value: string) {
  const normalized = value.trim()
  const country = countries.find(([code]) => normalized.startsWith(code))?.[0] || '+977'
  return { country, number: normalized.startsWith(country) ? normalized.slice(country.length).trim() : normalized }
}

function fullPhone(country: string, number: string) {
  return number.trim() ? `${country}${number.replace(/^0+/, '').replace(/\s+/g, '')}` : ''
}

function useFilePreview(file: File | null, fallback: string, removed: boolean) {
  const [url, setUrl] = useState(removed ? '' : fallback)
  useEffect(() => {
    if (removed) { setUrl(''); return }
    if (!file) { setUrl(fallback); return }
    const next = URL.createObjectURL(file)
    setUrl(next)
    return () => URL.revokeObjectURL(next)
  }, [fallback, file, removed])
  return url
}

export function HospitalityBusinessProfile({
  organizationId,
  initial,
  onSaved,
}: {
  organizationId: number
  initial: Venue
  onSaved: (venue: Venue) => void
}) {
  const [draft, setDraft] = useState(() => structuredClone(initial))
  const [tab, setTab] = useState<ProfileTab>('basic')
  const [phone, setPhone] = useState(() => splitPhone(initial.venue.phone))
  const [whatsapp, setWhatsapp] = useState(() => splitPhone(initial.venue.whatsapp))
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [removeLogo, setRemoveLogo] = useState(false)
  const [removeCover, setRemoveCover] = useState(false)
  const [scheduleTouched, setScheduleTouched] = useState(false)
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const [message, setMessage] = useState('')
  const [customAppName, setCustomAppName] = useState('')
  const [customAppIcon, setCustomAppIcon] = useState('')
  const [customAppUrl, setCustomAppUrl] = useState('')
  const [customAppOpen, setCustomAppOpen] = useState(false)
  const logoPreview = useFilePreview(logoFile, initial.venue.logo, removeLogo)
  const coverPreview = useFilePreview(coverFile, initial.venue.coverImage, removeCover)
  const changed = useMemo(() => JSON.stringify(draft) !== JSON.stringify(initial)
    || fullPhone(phone.country, phone.number) !== initial.venue.phone
    || fullPhone(whatsapp.country, whatsapp.number) !== initial.venue.whatsapp
    || Boolean(logoFile || coverFile || removeLogo || removeCover),
  [coverFile, draft, initial, logoFile, phone, removeCover, removeLogo, whatsapp])

  const updateVenue = <K extends keyof Venue['venue']>(key: K, value: Venue['venue'][K]) => {
    setDraft((current) => ({ ...current, venue: { ...current.venue, [key]: value } }))
    setStatus('idle')
  }
  const updateOrganizationName = (name: string) => {
    setDraft((current) => ({ ...current, organization: { ...current.organization, name } }))
    setStatus('idle')
  }

  function updateDay(day: string, value: DaySchedule) {
    setScheduleTouched(true)
    updateVenue('openingSchedule', { ...completeSchedule(draft.venue.openingSchedule), [day]: value })
  }

  function updateLink(index: number, patch: Partial<Venue['links'][number]>) {
    setDraft((current) => ({ ...current, links: current.links.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item) }))
    setStatus('idle')
  }


  function updateBuiltInLink(linkType: (typeof linkTypeOptions)[number][0], value: string) {
    setDraft((current) => {
      const index = current.links.findIndex((link) => link.link_type === linkType)
      if (index < 0) {
        if (!value.trim()) return current
        const label = linkTypeOptions.find(([type]) => type === linkType)?.[1] || linkType
        return { ...current, links: [...current.links, { id: 0, link_type: linkType, label, value, icon: '', display_order: current.links.length, is_active: true }] }
      }
      if (!value.trim()) return { ...current, links: current.links.filter((_, itemIndex) => itemIndex !== index) }
      return { ...current, links: current.links.map((link, itemIndex) => itemIndex === index ? { ...link, value } : link) }
    })
    setStatus('idle')
  }

  function addCustomApp() {
    const label = customAppName.trim()
    const value = customAppUrl.trim()
    if (!label || !value) return
    setDraft((current) => ({
      ...current,
      links: [...current.links, { id: 0, link_type: 'custom', label, value, icon: customAppIcon.trim(), display_order: current.links.length, is_active: true }],
    }))
    setStatus('idle')
    setCustomAppName('')
    setCustomAppIcon('')
    setCustomAppUrl('')
    setCustomAppOpen(false)
  }

  async function save(event: FormEvent) {
    event.preventDefault()
    if (!changed || status === 'saving') return
    setStatus('saving'); setMessage('')
    try {
      const body = new FormData()
      const values = {
        name: draft.organization.name, slogan: draft.organization.slogan || '', venue_type: draft.venue.type,
        address: draft.venue.address, map_url: draft.venue.mapUrl,
        phone: fullPhone(phone.country, phone.number), email: draft.venue.email, website: draft.venue.website,
        whatsapp: fullPhone(whatsapp.country, whatsapp.number), whatsapp_same_as_phone: draft.venue.whatsappSameAsPhone,
        google_review_url: draft.venue.googleReviewUrl,
        primary_color: draft.venue.primaryColor, secondary_color: draft.venue.secondaryColor,
        feedback_enabled: draft.feedbackEnabled,
        links: JSON.stringify(draft.links), remove_logo: removeLogo, remove_cover_image: removeCover,
      }
      Object.entries(values).forEach(([key, value]) => body.append(key, String(value ?? '')))
      if (scheduleTouched) body.append('opening_schedule', JSON.stringify(completeSchedule(draft.venue.openingSchedule)))
      if (logoFile) body.append('logo', logoFile)
      if (coverFile) body.append('cover_image', coverFile)
      const saved = await apiFetch<Venue>(`/api/organizations/${organizationId}/venue/`, { method: 'POST', body })
      setDraft(structuredClone(saved)); setLogoFile(null); setCoverFile(null); setRemoveLogo(false); setRemoveCover(false); setScheduleTouched(false)
      setPhone(splitPhone(saved.venue.phone)); setWhatsapp(splitPhone(saved.venue.whatsapp))
      setStatus('saved'); setMessage('Business profile saved and published.')
      notify({ kind: 'success', title: 'Profile saved', message: 'Your customer profile is updated and published.' })
      onSaved(saved)
    } catch (reason) {
      setStatus('error'); setMessage(displayError(reason))
    }
  }



  return (
    <form className="business-profile-editor" onSubmit={save}>
      {initial.sourceConflicts?.length ? <div className="manage-alert business-profile-conflict flex items-center justify-between gap-3 border border-red-200 rounded-md bg-red-50 p-3 text-red-800 text-xs [&.is-success]:border-emerald-200 [&.is-success]:bg-emerald-50 [&.is-success]:text-emerald-700 [&_.manage-button]:min-h-[30px] [&_.manage-button]:px-2.5 [&_.manage-button]:py-1.5 [&_.manage-button]:text-xs" role="status"><strong>Older Settings values differ</strong><span>The current public values are shown here for {initial.sourceConflicts.join(', ')}. Saving confirms these values and aligns the older copies.</span></div> : null}
      <div className="business-profile-toolbar">
        <nav aria-label="Business profile sections">
          {([['basic', 'Basic details'], ['contact', 'Contact & location'], ['links', 'Links'], ['appearance', 'Appearance']] as const).map(([key, label]) => <button type="button" className={tab === key ? 'is-active' : ''} aria-current={tab === key ? 'page' : undefined} onClick={() => setTab(key)} key={key}>{label}</button>)}
        </nav>
      </div>
      <div className="business-profile-layout">
        <section className="manage-card business-profile-form-card [border-width:0.5px] border-(--manage-line) rounded-md bg-(--manage-surface)">
          {tab === 'basic' ? <>
            <header><h2>Basic details</h2><p>Introduce the business using the information customers should see.</p></header>
            <div className={formGridClass}>
              <Field label="Business name" wide><TextInput required value={draft.organization.name} onChange={(event) => updateOrganizationName(event.target.value)} /></Field>
              <Field label="Venue type"><SelectInput value={draft.venue.type} onChange={(event) => updateVenue('type', event.target.value)}><option value="hotel">Hotel</option><option value="cafe">Café</option><option value="restaurant">Restaurant</option><option value="bar">Bar</option><option value="other">Other</option></SelectInput></Field>
              <Field label="Customer feedback"><label className="business-inline-check"><input type="checkbox" checked={draft.feedbackEnabled} onChange={(event) => { setDraft((current) => ({ ...current, feedbackEnabled: event.target.checked })); setStatus('idle') }} /> Enable feedback form</label></Field>
              <Field label="Tagline" wide hint={`${(draft.organization.slogan || '').length}/255 characters`}><TextInput maxLength={255} value={draft.organization.slogan || ''} onChange={(event) => setDraft((current) => ({ ...current, organization: { ...current.organization, slogan: event.target.value } }))} placeholder="A short line customers will remember" /></Field>
              <Field label="Business logo"><ImageAdjustInput key={removeLogo ? 'logo-removed' : 'logo'} label="Choose and crop logo" mode="logo" currentUrl={removeLogo ? '' : initial.venue.logo} onChange={(file) => { setLogoFile(file); setRemoveLogo(false); setStatus('idle') }} />{logoPreview ? <button type="button" className="business-profile-remove" onClick={() => { setLogoFile(null); setRemoveLogo(true); setStatus('idle') }} aria-label="Remove business logo" title="Remove business logo"><Trash2 size={13} /></button> : null}</Field>
              <Field label="Cover image"><ImageAdjustInput key={removeCover ? 'cover-removed' : 'cover'} label="Choose and crop cover" mode="cover" currentUrl={removeCover ? '' : initial.venue.coverImage} onChange={(file) => { setCoverFile(file); setRemoveCover(false); setStatus('idle') }} />{coverPreview ? <button type="button" className="business-profile-remove" onClick={() => { setCoverFile(null); setRemoveCover(true); setStatus('idle') }} aria-label="Remove cover image" title="Remove cover image"><Trash2 size={13} /></button> : null}</Field>
            </div>
          </> : null}
          {tab === 'contact' ? <>
            <header><h2>Contact & location</h2><p>Make it easy for customers to visit, call, message, or reserve.</p></header>
            <div className={formGridClass}>
              <Field label="Address" wide><TextArea value={draft.venue.address} onChange={(event) => updateVenue('address', event.target.value)} /></Field>
              <Field label="Google Maps / directions link" wide><TextInput type="url" value={draft.venue.mapUrl} onChange={(event) => updateVenue('mapUrl', event.target.value)} placeholder="https://maps.google.com/..." /></Field>
              <Field label="Phone"><div className="business-phone"><SelectInput aria-label="Phone country code" value={phone.country} onChange={(event) => setPhone({ ...phone, country: event.target.value })}>{countries.map(([code, label]) => <option value={code} key={code}>{label}</option>)}</SelectInput><TextInput type="tel" value={phone.number} onChange={(event) => setPhone({ ...phone, number: event.target.value })} /></div></Field>
              <Field label="WhatsApp"><label className="business-inline-check"><input type="checkbox" checked={draft.venue.whatsappSameAsPhone} onChange={(event) => updateVenue('whatsappSameAsPhone', event.target.checked)} /> Same as phone</label>{!draft.venue.whatsappSameAsPhone ? <div className="business-phone"><SelectInput aria-label="WhatsApp country code" value={whatsapp.country} onChange={(event) => setWhatsapp({ ...whatsapp, country: event.target.value })}>{countries.map(([code, label]) => <option value={code} key={code}>{label}</option>)}</SelectInput><TextInput type="tel" value={whatsapp.number} onChange={(event) => setWhatsapp({ ...whatsapp, number: event.target.value })} /></div> : null}</Field>
              <Field label="Email"><TextInput type="email" value={draft.venue.email} onChange={(event) => updateVenue('email', event.target.value)} /></Field>
              <Field label="Website"><TextInput type="url" value={draft.venue.website} onChange={(event) => updateVenue('website', event.target.value)} /></Field>
            </div>
            <div className="business-hours"><header><h3>Opening hours</h3><p>Mark closed days or add separate intervals, such as lunch and dinner.</p>{!Object.keys(draft.venue.openingSchedule || {}).length && draft.venue.openingHours ? <small>Your previous free-text hours are still public and will remain unchanged until you edit this schedule.</small> : null}</header>{days.map(([key, label]) => { const day = completeSchedule(draft.venue.openingSchedule)[key]; return <div className="business-hours-row" key={key}><strong>{label}</strong><label><input type="checkbox" checked={day.closed} onChange={(event) => updateDay(key, { closed: event.target.checked, intervals: event.target.checked ? [] : (day.intervals.length ? day.intervals : [{ start: '09:00', end: '17:00' }]) })} /> Closed</label><div>{!day.closed ? day.intervals.map((interval, index) => <span key={index}><input aria-label={`${label} opening time ${index + 1}`} type="time" value={interval.start} onChange={(event) => updateDay(key, { ...day, intervals: day.intervals.map((item, itemIndex) => itemIndex === index ? { ...item, start: event.target.value } : item) })} /><em>to</em><input aria-label={`${label} closing time ${index + 1}`} type="time" value={interval.end} onChange={(event) => updateDay(key, { ...day, intervals: day.intervals.map((item, itemIndex) => itemIndex === index ? { ...item, end: event.target.value } : item) })} /><button type="button" aria-label={`Remove ${label} interval ${index + 1}`} onClick={() => updateDay(key, { ...day, intervals: day.intervals.filter((_, itemIndex) => itemIndex !== index) })}><X size={14} /></button></span>) : null}{!day.closed && day.intervals.length < 4 ? <button type="button" className="business-add-interval" onClick={() => updateDay(key, { ...day, intervals: [...day.intervals, { start: '18:00', end: '22:00' }] })}><Plus size={13} /> Add interval</button> : null}</div></div> })}</div>
          </> : null}
          {tab === 'links' ? <>
            <header><h2>Social links</h2><p>Add the channels you want customers to see on your profile.</p></header>
            <div className="business-google-link"><span className="business-social-icon is-google"><SocialIcon type="google" /></span><div><strong>Google review link</strong><TextInput aria-label="Google review link" type="url" value={draft.venue.googleReviewUrl} onChange={(event) => updateVenue('googleReviewUrl', event.target.value)} placeholder="Paste Google review link" /></div></div>
            <div className="business-predefined-links">{linkTypeOptions.map(([linkType, label]) => { const link = draft.links.find((item) => item.link_type === linkType); return <article key={linkType}><span className={`business-social-icon is-${linkType}`}><SocialIcon type={linkType} /></span><div className="business-social-fields"><strong>{label}</strong><TextInput aria-label={`${label} URL`} type={linkType === 'email' ? 'text' : 'url'} value={link?.value || ''} onChange={(event) => updateBuiltInLink(linkType, event.target.value)} placeholder={linkType === 'email' ? 'mailto:name@example.com' : 'https://...'} /></div></article> })}</div>
            {draft.links.filter((link) => link.link_type === 'custom').length ? <div className="business-custom-app-list">{draft.links.map((link, index) => link.link_type === 'custom' ? <article key={link.id || `custom-${index}`}><span className="business-social-icon"><SocialIcon type="custom" customIcon={link.icon} /></span><div className="business-custom-app-fields"><TextInput aria-label="Custom app name" value={link.label} onChange={(event) => updateLink(index, { label: event.target.value })} placeholder="App name" /><TextInput aria-label="Custom app icon URL" type="url" value={link.icon || ''} onChange={(event) => updateLink(index, { icon: event.target.value })} placeholder="Icon image URL" /><TextInput aria-label={`${link.label} URL`} type="url" value={link.value} onChange={(event) => updateLink(index, { value: event.target.value })} placeholder="https://..." /></div><button type="button" className="business-profile-remove" aria-label={`Remove ${link.label}`} title="Remove app" onClick={() => setDraft((current) => ({ ...current, links: current.links.filter((_, itemIndex) => itemIndex !== index) }))}><Trash2 size={14} /></button></article> : null)}</div> : null}
            {customAppOpen ? <div className="business-add-link-panel"><div className="business-add-link-fields"><TextInput aria-label="Custom app name" value={customAppName} onChange={(event) => setCustomAppName(event.target.value)} placeholder="App name" /><TextInput aria-label="Custom app icon URL" type="url" value={customAppIcon} onChange={(event) => setCustomAppIcon(event.target.value)} placeholder="Icon image URL" /><TextInput aria-label="Custom app link URL" type="url" value={customAppUrl} onChange={(event) => setCustomAppUrl(event.target.value)} placeholder="https://..." /></div><button type="button" className={`manage-button  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton}`} disabled={!customAppName.trim() || !customAppUrl.trim()} onClick={addCustomApp}><Plus size={14} /> Add custom app</button></div> : <button type="button" className={`manage-button  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton}`} onClick={() => setCustomAppOpen(true)}><Plus size={14} /> Add your custom app</button>}
          </> : null}
          {tab === 'appearance' ? <>
            <header><h2>Appearance</h2><p>Choose accessible colours for the customer profile. Card design remains separate.</p></header>
            <div className="business-colours"><label><span>Primary colour</span><input type="color" value={draft.venue.primaryColor} onChange={(event) => updateVenue('primaryColor', event.target.value)} /><TextInput value={draft.venue.primaryColor} onChange={(event) => updateVenue('primaryColor', event.target.value)} pattern="#[0-9a-fA-F]{6}" /></label><label><span>Accent colour</span><input type="color" value={draft.venue.secondaryColor} onChange={(event) => updateVenue('secondaryColor', event.target.value)} /><TextInput value={draft.venue.secondaryColor} onChange={(event) => updateVenue('secondaryColor', event.target.value)} pattern="#[0-9a-fA-F]{6}" /></label></div>
          </> : null}
        </section>
      </div>
      <footer className={`business-profile-savebar is-${status}`}><div><strong>{status === 'saving' ? 'Saving changes…' : status === 'error' ? 'Could not save' : changed ? 'Unsaved changes' : status === 'saved' ? 'Saved' : 'Everything is up to date'}</strong>{message && !changed ? <span role={status === 'error' ? 'alert' : 'status'}>{message}</span> : changed ? <span>Select Save profile to publish these changes.</span> : null}</div><button type="submit" className={`manage-button is-primary  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton}`} disabled={!changed || status === 'saving'}><Save size={14} />{status === 'saving' ? 'Saving…' : 'Save profile'}</button></footer>
    </form>
  )
}
