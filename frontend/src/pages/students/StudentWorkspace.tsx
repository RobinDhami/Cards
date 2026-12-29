import { formGridThreeClass, formGridClass, formActionsClass } from '../../components/manage/FormControls'
import { useCallback, useEffect, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import Activity from 'lucide-react/dist/esm/icons/activity.js'
import ArrowLeft from 'lucide-react/dist/esm/icons/arrow-left.js'
import Camera from 'lucide-react/dist/esm/icons/camera.js'
import CheckCircle from 'lucide-react/dist/esm/icons/check-circle.js'
import Download from 'lucide-react/dist/esm/icons/download.js'
import Edit3 from 'lucide-react/dist/esm/icons/edit-3.js'
import Eye from 'lucide-react/dist/esm/icons/eye.js'
import ImageIcon from 'lucide-react/dist/esm/icons/image.js'
import ImagePlus from 'lucide-react/dist/esm/icons/image-plus.js'
import LayoutDashboard from 'lucide-react/dist/esm/icons/layout-dashboard.js'
import MapPin from 'lucide-react/dist/esm/icons/map-pin.js'
import Phone from 'lucide-react/dist/esm/icons/phone.js'
import QrCode from 'lucide-react/dist/esm/icons/qr-code.js'
import Save from 'lucide-react/dist/esm/icons/save.js'
import Share2 from 'lucide-react/dist/esm/icons/share-2.js'
import ShieldCheck from 'lucide-react/dist/esm/icons/shield-check.js'
import UploadIcon from 'lucide-react/dist/esm/icons/upload.js'
import User from 'lucide-react/dist/esm/icons/user.js'
import UserRound from 'lucide-react/dist/esm/icons/user-round.js'
import {
  Field,
  FileInput,
  FormSection,
  SelectInput,
  TextArea,
  TextInput,
  Toggle,
} from '../../components/manage/FormControls'
import { ManageShell } from '../../components/manage/ManageShell'
import { MediaDropZone } from '../../components/manage/MediaDropZone'
import { Feedback } from '../../design-system/Feedback'
import { DigitalContactCard } from '../../features/digital-card/DigitalContactCard'
import { usePublicStudent } from '../../features/digital-card/api'
import { ClubMemberPublicProfile } from '../../features/club-profile/ClubMemberPublicProfile'
import { apiFetch, displayError, jsonBody } from '../../lib/api'
import './StudentWorkspace.css'

type Choice = { value: string | number; label: string; description?: string; palette?: string[] }

type StudentOptions = {
  colleges: Choice[]
  profileCategories: Choice[]
  memberTypes: Choice[]
  academicLevels: Choice[]
  genders: Choice[]
  schoolRoles: Choice[]
  socials: Choice[]
  printCardTypes: Choice[]
  printOrientations: Choice[]
  frontDesigns: Choice[]
  backDesigns: Choice[]
}

type StudentManageProfile = {
  id: number
  fields: Record<string, string | boolean | number | null>
  collegeId: number | null
  collegeName: string
  organizationType: string
  uniqueIdentifier: string
  profilePhoto: string
  coverPhoto: string
  quote: string
  cv: string
  birthCertificate: string
  skills: string[]
  canManageSchoolFields: boolean
  completion: number
  publicUrl: string
  options: StudentOptions
}

type OwnerDashboard = {
  profile: StudentManageProfile
  organization: string
  stats: {
    views: number
    downloads: number
    contacts: number
    totalEngagement: number
    completion: number
    isVisible: boolean
    passwordChangeRequired: boolean
  }
  daily: Array<{ day: string; view: number; download: number; contact: number }>
  recent: Array<{ id: number; type: string; action: string; createdAt: string }>
}

function studentIdFromPath() {
  return Number(window.location.pathname.match(/(?:student(?:\/edit)?|dashboard\/edit)\/(\d+)/)?.[1] ?? 0)
}

function clubMemberIdFromPath() {
  return Number(window.location.pathname.match(/club-members\/(\d+)/)?.[1] ?? 0)
}

export function PublicClubMemberCard() {
  return <ClubMemberPublicProfile studentId={clubMemberIdFromPath()} />
}

export function PublicStudentCard() {
  const studentId = studentIdFromPath()
  const { data: profile, error, isPending } = usePublicStudent(studentId)

  useEffect(() => {
    if (profile) document.title = `${profile.name} | Tap2Connect Digital ID`
  }, [profile])

  if (error) return <Feedback title="Digital identity unavailable" message={displayError(error)} />
  if (isPending || !profile) return <Feedback loading message="Loading digital identity…" />

  if (profile.school.organizationType === 'club' && profile.memberType === 'Member') {
    return <ClubMemberPublicProfile studentId={studentId} actions={profile.actions} />
  }

  return <DigitalContactCard profile={profile} />
}

function ownerNav(studentId: number, publicUrl = '') {
  return [
    { label: 'Overview', href: `/student/${studentId}/manage/`, icon: LayoutDashboard, active: window.location.pathname.includes('/manage') },
    { label: 'Edit profile', href: `/student/edit/${studentId}`, icon: Edit3, active: window.location.pathname.includes('/student/edit/') },
    { label: 'Public card', href: publicUrl || `/student/${studentId}/contact-card/`, icon: Eye },
  ]
}

function Metric({
  label,
  value,
  icon,
}: {
  label: string
  value: string | number
  icon: ReactNode
}) {
  return (
    <article className="student-owner-metric manage-card [border-width:0.5px] border-(--manage-line) rounded-md bg-(--manage-surface)">
      <span>{icon}</span>
      <div><small>{label}</small><strong>{value}</strong></div>
    </article>
  )
}

export function StudentOwnerDashboard() {
  const studentId = studentIdFromPath()
  const [dashboard, setDashboard] = useState<OwnerDashboard | null>(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [passwordOpen, setPasswordOpen] = useState(false)
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })

  const load = useCallback(() => apiFetch<{ dashboard: OwnerDashboard }>(`/api/manage/students/${studentId}/dashboard/`)
    .then((payload) => setDashboard(payload.dashboard))
    .catch((reason) => setError(displayError(reason))), [studentId])

  useEffect(() => {
    load()
    document.title = 'Profile dashboard | Tap2Connect'
  }, [load])

  async function action(payload: Record<string, string>) {
    setError('')
    setMessage('')
    try {
      const response = await apiFetch<{ dashboard: OwnerDashboard }>(`/api/manage/students/${studentId}/dashboard/`, {
        method: 'POST',
        body: jsonBody(payload),
      })
      setDashboard(response.dashboard)
      setMessage('Profile settings updated.')
      setPasswordOpen(false)
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (reason) {
      setError(displayError(reason))
    }
  }

  if (!dashboard) return <div className="manage-state grid min-h-[60vh] place-items-center text-muted text-sm">{error || 'Loading profile dashboard…'}</div>
  const passwordChangeRequired = dashboard.stats.passwordChangeRequired

  return (
    <ManageShell
      brand={dashboard.organization}
      brandDetail="Digital identity"
      logo={dashboard.profile.profilePhoto}
      nav={ownerNav(studentId, dashboard.profile.publicUrl)}
      title={`Hello, ${String(dashboard.profile.fields.name).split(' ')[0]}`}
      subtitle={`${dashboard.stats.completion}% profile completion`}
      userName={String(dashboard.profile.fields.name)}
      userRole="Profile owner"
      accent="#3154d7"
      actions={<a className="manage-button inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60" href={dashboard.profile.publicUrl} target="_blank" rel="noreferrer"><Eye size={14} />View card</a>}
    >
      {error ? <div className="manage-alert student-owner-message flex items-center justify-between gap-3 border border-red-200 rounded-md bg-red-50 p-3 text-red-800 text-xs [&.is-success]:border-emerald-200 [&.is-success]:bg-emerald-50 [&.is-success]:text-emerald-700 [&_.manage-button]:min-h-[30px] [&_.manage-button]:px-2.5 [&_.manage-button]:py-1.5 [&_.manage-button]:text-xs">{error}</div> : null}
      {message ? <div className="manage-alert is-success student-owner-message flex items-center justify-between gap-3 border border-red-200 rounded-md bg-red-50 p-3 text-red-800 text-xs [&.is-success]:border-emerald-200 [&.is-success]:bg-emerald-50 [&.is-success]:text-emerald-700 [&_.manage-button]:min-h-[30px] [&_.manage-button]:px-2.5 [&_.manage-button]:py-1.5 [&_.manage-button]:text-xs">{message}</div> : null}
      {passwordChangeRequired ? <div className="manage-alert student-owner-message flex items-center justify-between gap-3 border border-red-200 rounded-md bg-red-50 p-3 text-red-800 text-xs [&.is-success]:border-emerald-200 [&.is-success]:bg-emerald-50 [&.is-success]:text-emerald-700 [&_.manage-button]:min-h-[30px] [&_.manage-button]:px-2.5 [&_.manage-button]:py-1.5 [&_.manage-button]:text-xs">Set a new password before using your profile workspace.</div> : null}
      <section className="student-owner-summary manage-card [border-width:0.5px] border-(--manage-line) rounded-md bg-(--manage-surface)">
        <div>
          <span>{dashboard.profile.profilePhoto ? <img src={dashboard.profile.profilePhoto} alt="" /> : <UserRound size={23} />}</span>
          <div>
            <h2>{String(dashboard.profile.fields.name)}</h2>
            <p>{String(dashboard.profile.fields.role)} · {dashboard.organization}</p>
          </div>
        </div>
        <Toggle
          label={dashboard.stats.isVisible ? 'Public card visible' : 'Public card hidden'}
          checked={dashboard.stats.isVisible}
          onChange={() => action({ action: 'toggle_contact_card' })}
        />
      </section>

      <section className="student-owner-metrics">
        <Metric label="Profile views" value={dashboard.stats.views} icon={<Eye size={18} />} />
        <Metric label="Contact actions" value={dashboard.stats.contacts} icon={<Phone size={18} />} />
        <Metric label="vCard downloads" value={dashboard.stats.downloads} icon={<Download size={18} />} />
        <Metric label="Total engagement" value={dashboard.stats.totalEngagement} icon={<Activity size={18} />} />
      </section>

      <section className="student-owner-grid">
        <article className="manage-card student-owner-chart [border-width:0.5px] border-(--manage-line) rounded-md bg-(--manage-surface)">
          <div><h2>Last 7 days</h2><p>Views, contact actions, and downloads</p></div>
          <div className="student-bars">
            {dashboard.daily.map((day) => {
              const total = day.view + day.contact + day.download
              const maximum = Math.max(...dashboard.daily.map((item) => item.view + item.contact + item.download), 1)
              return (
                <span key={day.day}>
                  <i style={{ height: `${Math.max(6, (total / maximum) * 100)}%` }} title={`${total} interactions`} />
                  <small>{new Date(day.day).toLocaleDateString('en', { weekday: 'short' })}</small>
                </span>
              )
            })}
          </div>
        </article>
        <article className="manage-card student-owner-activity [border-width:0.5px] border-(--manage-line) rounded-md bg-(--manage-surface)">
          <div><h2>Recent activity</h2><p>Latest events on your card</p></div>
          {dashboard.recent.length === 0 ? <p className="student-no-activity">Activity appears after the card is opened.</p> : dashboard.recent.map((item) => (
            <div key={item.id}>
              <span><Activity size={13} /></span>
              <strong>{item.type}<small>{item.action || 'Digital card'}</small></strong>
              <time>{new Date(item.createdAt).toLocaleDateString()}</time>
            </div>
          ))}
        </article>
      </section>

      <section className="student-owner-tools manage-card [border-width:0.5px] border-(--manage-line) rounded-md bg-(--manage-surface)">
        <div>
          <h2>Profile tools</h2>
          <p>Keep your identity current and secure.</p>
        </div>
        {!passwordChangeRequired ? <a className="manage-button is-primary inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60" href={`/student/edit/${studentId}`}><Edit3 size={14} />Edit profile</a> : null}
        <button className="manage-button inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60" type="button" onClick={() => setPasswordOpen((current) => !current)}><ShieldCheck size={14} />{passwordChangeRequired ? 'Set password' : 'Change password'}</button>
        {!passwordChangeRequired ? <a className="manage-button inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60" href={dashboard.profile.publicUrl}><QrCode size={14} />Open card</a> : null}
      </section>

      {(passwordOpen || passwordChangeRequired) ? (
        <form
          className="student-password-panel manage-card [border-width:0.5px] border-(--manage-line) rounded-md bg-(--manage-surface)"
          onSubmit={(event) => {
            event.preventDefault()
            action({ action: 'change_password', ...passwords })
          }}
        >
          <h2>{passwordChangeRequired ? 'Set your password' : 'Change password'}</h2>
          <div className={formGridThreeClass}>
            <Field label="Current password"><TextInput type="password" value={passwords.currentPassword} onChange={(event) => setPasswords((current) => ({ ...current, currentPassword: event.target.value }))} required /></Field>
            <Field label="New password"><TextInput type="password" value={passwords.newPassword} onChange={(event) => setPasswords((current) => ({ ...current, newPassword: event.target.value }))} required /></Field>
            <Field label="Confirm password"><TextInput type="password" value={passwords.confirmPassword} onChange={(event) => setPasswords((current) => ({ ...current, confirmPassword: event.target.value }))} required /></Field>
          </div>
          <button className="manage-button is-primary inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60" type="submit">Update password</button>
        </form>
      ) : null}
    </ManageShell>
  )
}

const basicFields = [
  ['name', 'Full name'],
  ['email', 'Email'],
  ['phone', 'Phone'],
  ['organization_name', 'Organization name'],
  ['role', 'Role'],
  ['address', 'Address'],
  ['map_url', 'Map link'],
] as const

const socialFields = [
  ['website', 'Website'],
  ['whatsapp', 'WhatsApp'],
  ['linkedin', 'LinkedIn'],
  ['instagram', 'Instagram'],
  ['facebook', 'Facebook'],
  ['youtube', 'YouTube'],
] as const

function fieldString(fields: Record<string, string | boolean | number | null>, key: string) {
  return String(fields[key] ?? '')
}

function fileNameFromUrl(url: string) {
  if (!url) return ''
  const name = url.split('?')[0].split('/').filter(Boolean).pop() ?? ''
  return name.replaceAll('%20', ' ')
}

function EditSection({
  icon,
  title,
  description,
  children,
  delay,
}: {
  icon: ReactNode
  title: string
  description?: string
  children: ReactNode
  delay: number
}) {
  return (
    <section className="student-edit-section" style={{ animationDelay: `${delay}s` }}>
      <header className="student-edit-section-head">
        <span>{icon}</span>
        <div>
          <h2>{title}</h2>
          {description ? <p>{description}</p> : null}
        </div>
      </header>
      {children}
    </section>
  )
}

function EditField({
  label,
  children,
  wide,
  help,
}: {
  label: string
  children: ReactNode
  wide?: boolean
  help?: string
}) {
  return (
    <label className={`student-edit-field${wide ? ' is-wide' : ''}`}>
      <span>{label}</span>
      {children}
      {help ? <small>{help}</small> : null}
    </label>
  )
}

function UploadZone({
  label,
  icon,
  currentUrl,
  file,
  emptyText,
  onPick,
  onFile,
  accept,
}: {
  label: string
  icon: ReactNode
  currentUrl?: string
  file?: File | null
  emptyText: string
  onPick: () => void
  onFile: (file: File) => void
  accept: string
}) {
  return (
    <div>
      <span className="student-edit-upload-label">{label}</span>
      <MediaDropZone accept={accept} onFile={onFile}>
      <button className={`student-edit-upload${currentUrl || file ? ' has-file' : ''}`} type="button" onClick={onPick}>
        {icon}
        <span>{file?.name || fileNameFromUrl(currentUrl || '') || emptyText}</span>
      </button>
      </MediaDropZone>
    </div>
  )
}

export function StudentEditor() {
  const studentId = studentIdFromPath()
  const [profile, setProfile] = useState<StudentManageProfile | null>(null)
  const [fields, setFields] = useState<Record<string, string | boolean | number | null>>({})
  const [skills, setSkills] = useState('')
  const [files, setFiles] = useState<Record<string, File | null>>({})
  const [previews, setPreviews] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState('')

  useEffect(() => {
    apiFetch<{ profile: StudentManageProfile }>(`/api/manage/students/${studentId}/`)
      .then((payload) => {
        setProfile(payload.profile)
        setFields(payload.profile.fields)
        setSkills(payload.profile.skills.join(', '))
        document.title = `Edit ${payload.profile.fields.name} | Tap2Connect`
      })
      .catch((reason) => setError(displayError(reason)))
  }, [studentId])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 2400)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => () => {
    Object.values(previews).forEach((url) => URL.revokeObjectURL(url))
  }, [previews])

  function update(key: string, value: string | boolean) {
    setFields((current) => ({ ...current, [key]: value }))
    setSuccess('')
  }

  function updateFile(key: string, file: File | null) {
    setFiles((current) => ({ ...current, [key]: file }))
    if (!file) return
    setPreviews((current) => {
      if (current[key]) URL.revokeObjectURL(current[key])
      return { ...current, [key]: URL.createObjectURL(file) }
    })
    setSuccess('')
  }

  function toggleSocial(value: string, checked: boolean) {
    const selected = new Set(fieldString(fields, 'social_stack').split(',').map((item) => item.trim()).filter(Boolean))
    if (checked) selected.add(value)
    else selected.delete(value)
    update('social_stack', Array.from(selected).join(','))
  }

  async function save(event: FormEvent) {
    event.preventDefault()
    if (!profile) return
    setSaving(true)
    setError('')
    setSuccess('')
    const body = new FormData()
    Object.entries(fields).forEach(([key, value]) => body.append(key, value === null ? '' : String(value)))
    body.set('college', String(fields.college ?? profile.collegeId ?? ''))
    body.append('skills', JSON.stringify(skills.split(',').map((item) => item.trim()).filter(Boolean)))
    if (profile.organizationType === 'club') body.append('quote', profile.quote)
    Object.entries(files).forEach(([key, file]) => {
      if (file) body.append(key, file)
    })
    try {
      const response = await apiFetch<{ profile: StudentManageProfile }>(`/api/manage/students/${studentId}/`, {
        method: 'POST',
        body,
      })
      setProfile(response.profile)
      setFields(response.profile.fields)
      setSkills(response.profile.skills.join(', '))
      setFiles({})
      setPreviews((current) => {
        Object.values(current).forEach((url) => URL.revokeObjectURL(url))
        return {}
      })
      setSuccess('Profile saved successfully.')
      setToast('Student data saved successfully!')
    } catch (reason) {
      setError(displayError(reason))
    } finally {
      setSaving(false)
    }
  }

  if (!profile) return <div className="manage-state grid min-h-[60vh] place-items-center text-muted text-sm">{error || 'Loading profile editor...'}</div>

  const selectedSocials = new Set(fieldString(fields, 'social_stack').split(',').map((item) => item.trim()).filter(Boolean))
  const isClubProfile = profile.organizationType === 'club'
  const canEditCover = !isClubProfile || profile.canManageSchoolFields
  const profilePhoto = previews.profile_photo || profile.profilePhoto
  const coverPhoto = previews.cover_photo || profile.coverPhoto
  const profileInputId = `student-profile-photo-${studentId}`
  const coverInputId = `student-cover-photo-${studentId}`

  return (
    <main className="student-edit-page">
      <header className="student-edit-hero">
        <div>
          <a href={profile.publicUrl}><ArrowLeft size={15} aria-hidden="true" />Back to card</a>
          <h1>Edit Student Profile</h1>
          <p>Update digital identity, contact details, and public card settings.</p>
        </div>
      </header>

      <form className="student-edit-form" onSubmit={save}>
        {error ? <div className="manage-alert student-owner-message flex items-center justify-between gap-3 border border-red-200 rounded-md bg-red-50 p-3 text-red-800 text-xs [&.is-success]:border-emerald-200 [&.is-success]:bg-emerald-50 [&.is-success]:text-emerald-700 [&_.manage-button]:min-h-[30px] [&_.manage-button]:px-2.5 [&_.manage-button]:py-1.5 [&_.manage-button]:text-xs">{error}</div> : null}
        {success ? <div className="manage-alert is-success student-owner-message flex items-center justify-between gap-3 border border-red-200 rounded-md bg-red-50 p-3 text-red-800 text-xs [&.is-success]:border-emerald-200 [&.is-success]:bg-emerald-50 [&.is-success]:text-emerald-700 [&_.manage-button]:min-h-[30px] [&_.manage-button]:px-2.5 [&_.manage-button]:py-1.5 [&_.manage-button]:text-xs">{success}</div> : null}

        <section className="student-edit-preview">
          {canEditCover ? (
            <button className="student-edit-cover" type="button" onClick={() => document.getElementById(coverInputId)?.click()}>
              {coverPhoto ? <img src={coverPhoto} alt={`${fieldString(fields, 'name')} cover photo`} /> : null}
              <span><ImagePlus size={16} aria-hidden="true" />{isClubProfile ? 'Change club cover' : 'Change cover'}</span>
            </button>
          ) : (
            <div className="student-edit-cover">
              {coverPhoto ? <img src={coverPhoto} alt={`${profile.collegeName} cover photo`} /> : null}
            </div>
          )}
          <div className="student-edit-avatar-row">
            <button className="student-edit-avatar" type="button" onClick={() => document.getElementById(profileInputId)?.click()}>
              {profilePhoto ? <img src={profilePhoto} alt={`${fieldString(fields, 'name')} profile photo`} /> : <span>{fieldString(fields, 'name').slice(0, 1).toUpperCase() || 'S'}</span>}
            </button>
            <button className="student-edit-avatar-action" type="button" aria-label="Change profile photo" onClick={() => document.getElementById(profileInputId)?.click()}>
              <Camera size={16} aria-hidden="true" />
            </button>
            <div>
              <h2>{fieldString(fields, 'name')}</h2>
              <p>{fieldString(fields, 'role') || fieldString(fields, 'member_type')} - {fieldString(fields, 'organization_name') || profile.collegeName}</p>
            </div>
          </div>
          <input id={profileInputId} type="file" accept="image/*" hidden onChange={(event) => updateFile('profile_photo', event.target.files?.[0] ?? null)} />
          {canEditCover ? <input id={coverInputId} type="file" accept="image/*" hidden onChange={(event) => updateFile('cover_photo', event.target.files?.[0] ?? null)} /> : null}
        </section>

        <EditSection icon={<User size={16} />} title="Profile Basics" delay={0.4}>
          <div className="student-edit-grid is-two">
            <EditField label="Full Name"><input className="student-edit-input" name="name" value={fieldString(fields, 'name')} placeholder="Full name" onChange={(event) => update('name', event.target.value)} /></EditField>
            <EditField label={profile.organizationType === 'club' ? 'Membership ID' : profile.organizationType === 'education' && fieldString(fields, 'member_type') !== 'student' ? 'Employee ID' : 'Student ID'}><input className="student-edit-input" value={profile.uniqueIdentifier} readOnly /></EditField>
            <EditField label="Role"><input className="student-edit-input" name="role" value={fieldString(fields, 'role')} placeholder="Role" onChange={(event) => update('role', event.target.value)} /></EditField>
            <EditField label="Organization / Brand Name" wide><input className="student-edit-input" name="organization_name" value={fieldString(fields, 'organization_name')} placeholder="Organization" onChange={(event) => update('organization_name', event.target.value)} /></EditField>
          </div>
        </EditSection>

        <EditSection icon={<Phone size={16} />} title="Contact" delay={0.6}>
          <div className="student-edit-grid is-two">
            <EditField label="Email"><input className="student-edit-input" type="email" name="email" value={fieldString(fields, 'email')} placeholder="Email" onChange={(event) => update('email', event.target.value)} /></EditField>
            <EditField label="Phone"><input className="student-edit-input" type="tel" name="phone" value={fieldString(fields, 'phone')} placeholder="Phone" onChange={(event) => update('phone', event.target.value)} /></EditField>
            <EditField label="Address" wide><input className="student-edit-input" name="address" value={fieldString(fields, 'address')} placeholder="Full address" onChange={(event) => update('address', event.target.value)} /></EditField>
            <EditField label="Map / Navigation Link" wide>
              <span className="student-edit-input-wrap">
                <input className="student-edit-input" name="map_url" value={fieldString(fields, 'map_url')} placeholder="Google Maps link" onChange={(event) => update('map_url', event.target.value)} />
                <MapPin size={16} aria-hidden="true" />
              </span>
            </EditField>
          </div>
        </EditSection>

        <EditSection
          icon={<UserRound size={16} />}
          title="About"
          description="A short introduction shown on the digital card."
          delay={0.63}
        >
          <div className="student-edit-grid is-two">
            <EditField label="Short Introduction" wide help="Who they are, what they do, and what matters to them.">
              <textarea className="student-edit-input" rows={3} name="about_intro" maxLength={500} value={fieldString(fields, 'about_intro') || fieldString(fields, 'bio')} placeholder="A concise public introduction" onChange={(event) => update('about_intro', event.target.value)} />
            </EditField>
          </div>
        </EditSection>

        <EditSection icon={<Share2 size={16} />} title="Digital Card Settings" delay={0.65}>
          <div className="student-edit-settings">
            <label className="student-edit-toggle">
              <span><strong>Public contact card</strong><small>Turn this on to keep the digital card publicly viewable.</small></span>
              <input type="checkbox" name="show_contact_card" checked={Boolean(fields.show_contact_card)} onChange={(event) => update('show_contact_card', event.target.checked)} />
            </label>

            <div>
              <span className="student-edit-upload-label">Social Icons To Show On Card</span>
              <div className="student-edit-social-choices">
                {profile.options.socials.map((choice) => (
                  <label key={choice.value}>
                    <input type="checkbox" name="social_stack" value={choice.value} checked={selectedSocials.has(String(choice.value))} onChange={(event) => toggleSocial(String(choice.value), event.target.checked)} />
                    <span>{choice.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="student-edit-grid is-two">
              {socialFields.map(([key, label]) => (
                <EditField label={label} key={key}>
                  <input className="student-edit-input" type={key === 'whatsapp' ? 'tel' : 'url'} name={key} value={fieldString(fields, key)} placeholder={key === 'whatsapp' ? '+97798XXXXXXXX' : label === 'Website' ? 'https://example.com' : `https://${String(key).replace('twitter', 'x')}.com/username`} onChange={(event) => update(key, event.target.value)} />
                </EditField>
              ))}
            </div>
          </div>
        </EditSection>

        {isClubProfile ? null : (
          <EditSection icon={<UploadIcon size={16} />} title="Uploads" delay={0.7}>
            <div className="student-edit-upload-grid">
              <UploadZone label="Profile Photo" icon={<Camera size={24} />} currentUrl={profile.profilePhoto} file={files.profile_photo} emptyText="Drop or choose a photo" accept="image/*" onFile={(file) => updateFile('profile_photo', file)} onPick={() => document.getElementById(profileInputId)?.click()} />
              <UploadZone label="Cover Photo" icon={<ImageIcon size={24} />} currentUrl={profile.coverPhoto} file={files.cover_photo} emptyText="Drop or choose a photo" accept="image/*" onFile={(file) => updateFile('cover_photo', file)} onPick={() => document.getElementById(coverInputId)?.click()} />
            </div>
          </EditSection>
        )}

        <div className="student-edit-actions">
          <button type="submit" disabled={saving}><CheckCircle size={16} aria-hidden="true" />{saving ? 'Saving...' : 'Save Changes'}</button>
          <a href={profile.publicUrl}><Eye size={16} aria-hidden="true" />Preview</a>
        </div>
      </form>

      <div className={`student-edit-toast${toast ? ' is-visible' : ''}`}>{toast}</div>
    </main>
  )
}

export function LegacyStudentEditor() {
  const studentId = studentIdFromPath()
  const [profile, setProfile] = useState<StudentManageProfile | null>(null)
  const [fields, setFields] = useState<Record<string, string | boolean | number | null>>({})
  const [skills, setSkills] = useState('')
  const [files, setFiles] = useState<Record<string, File | null>>({})
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    apiFetch<{ profile: StudentManageProfile }>(`/api/manage/students/${studentId}/`)
      .then((payload) => {
        setProfile(payload.profile)
        setFields(payload.profile.fields)
        setSkills(payload.profile.skills.join(', '))
        document.title = `Edit ${payload.profile.fields.name} | Tap2Connect`
      })
      .catch((reason) => setError(displayError(reason)))
  }, [studentId])

  function update(key: string, value: string | boolean) {
    setFields((current) => ({ ...current, [key]: value }))
    setSuccess('')
  }

  async function save(event: FormEvent) {
    event.preventDefault()
    if (!profile) return
    setSaving(true)
    setError('')
    setSuccess('')
    const body = new FormData()
    Object.entries(fields).forEach(([key, value]) => body.append(key, value === null ? '' : String(value)))
    body.append('college', String(profile.collegeId ?? ''))
    body.append('skills', JSON.stringify(skills.split(',').map((item) => item.trim()).filter(Boolean)))
    if (profile.organizationType === 'club') body.append('quote', profile.quote)
    Object.entries(files).forEach(([key, file]) => {
      if (file) body.append(key, file)
    })
    try {
      const response = await apiFetch<{ profile: StudentManageProfile }>(`/api/manage/students/${studentId}/`, {
        method: 'POST',
        body,
      })
      setProfile(response.profile)
      setFields(response.profile.fields)
      setSkills(response.profile.skills.join(', '))
      setFiles({})
      setSuccess('Profile saved successfully.')
    } catch (reason) {
      setError(displayError(reason))
    } finally {
      setSaving(false)
    }
  }

  if (!profile) return <div className="manage-state grid min-h-[60vh] place-items-center text-muted text-sm">{error || 'Loading profile editor…'}</div>
  const isClubProfile = profile.organizationType === 'club'

  return (
    <ManageShell
      brand={profile.collegeName || String(fields.organization_name) || 'Tap2Connect'}
      brandDetail="Digital identity"
      logo={profile.profilePhoto}
      nav={ownerNav(studentId, profile.publicUrl)}
      title="Edit Digital Profile"
      subtitle={`${profile.completion}% complete · ${profile.uniqueIdentifier}`}
      userName={String(fields.name)}
      userRole={profile.canManageSchoolFields ? 'School administrator' : 'Profile owner'}
      accent="#3154d7"
      actions={<a className="manage-button inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60" href={profile.publicUrl} target="_blank" rel="noreferrer"><Eye size={14} />Preview</a>}
    >
      <form onSubmit={save}>
        {error ? <div className="manage-alert student-owner-message flex items-center justify-between gap-3 border border-red-200 rounded-md bg-red-50 p-3 text-red-800 text-xs [&.is-success]:border-emerald-200 [&.is-success]:bg-emerald-50 [&.is-success]:text-emerald-700 [&_.manage-button]:min-h-[30px] [&_.manage-button]:px-2.5 [&_.manage-button]:py-1.5 [&_.manage-button]:text-xs">{error}</div> : null}
        {success ? <div className="manage-alert is-success student-owner-message flex items-center justify-between gap-3 border border-red-200 rounded-md bg-red-50 p-3 text-red-800 text-xs [&.is-success]:border-emerald-200 [&.is-success]:bg-emerald-50 [&.is-success]:text-emerald-700 [&_.manage-button]:min-h-[30px] [&_.manage-button]:px-2.5 [&_.manage-button]:py-1.5 [&_.manage-button]:text-xs">{success}</div> : null}

        <FormSection title="Profile identity" description="Main identity and contact details shown on the digital card.">
          <div className={formGridClass}>
            {basicFields.map(([key, label]) => (
              <Field label={label} key={key} wide={key === 'address'}>
                {key === 'address' ? (
                  <TextArea value={String(fields[key] ?? '')} onChange={(event) => update(key, event.target.value)} />
                ) : (
                  <TextInput type={key === 'email' ? 'email' : key === 'map_url' ? 'url' : 'text'} value={String(fields[key] ?? '')} onChange={(event) => update(key, event.target.value)} />
                )}
              </Field>
            ))}
          </div>
          <div className="professional-file-grid">
            <FileInput label="Profile photo" currentUrl={profile.profilePhoto} accept="image/*" onChange={(file) => setFiles((current) => ({ ...current, profile_photo: file }))} />
            {isClubProfile ? null : <FileInput label="Cover photo" currentUrl={profile.coverPhoto} accept="image/*" onChange={(file) => setFiles((current) => ({ ...current, cover_photo: file }))} />}
          </div>
        </FormSection>

        {profile.canManageSchoolFields ? (
          <FormSection title="School identity" description="School-managed academic and member details.">
            <div className={formGridThreeClass}>
              <Field label="Profile category"><SelectInput value={String(fields.profile_category ?? '')} onChange={(event) => update('profile_category', event.target.value)}>{profile.options.profileCategories.map((choice) => <option key={choice.value} value={choice.value}>{choice.label}</option>)}</SelectInput></Field>
              {profile.organizationType !== 'club' ? <Field label="Member type"><SelectInput value={String(fields.member_type ?? '')} onChange={(event) => update('member_type', event.target.value)}>{profile.options.memberTypes.map((choice) => <option key={choice.value} value={choice.value}>{choice.label}</option>)}</SelectInput></Field> : null}
              <Field label="Academic level"><SelectInput value={String(fields.academic_level ?? '')} onChange={(event) => update('academic_level', event.target.value)}><option value="">Not set</option>{profile.options.academicLevels.map((choice) => <option key={choice.value} value={choice.value}>{choice.label}</option>)}</SelectInput></Field>
              <Field label="Section"><TextInput value={String(fields.section ?? '')} onChange={(event) => update('section', event.target.value)} /></Field>
              <Field label="Roll number"><TextInput value={String(fields.roll_number ?? '')} onChange={(event) => update('roll_number', event.target.value)} /></Field>
              <Field label="Gender"><SelectInput value={String(fields.gender ?? '')} onChange={(event) => update('gender', event.target.value)}><option value="">Not set</option>{profile.options.genders.map((choice) => <option key={choice.value} value={choice.value}>{choice.label}</option>)}</SelectInput></Field>
            </div>
          </FormSection>
        ) : null}

        <FormSection title="Short introduction">
          <div className={formGridClass}>
            <Field label="About" wide><TextArea value={String(fields.about_intro ?? fields.bio ?? '')} onChange={(event) => update('about_intro', event.target.value)} /></Field>
          </div>
        </FormSection>

        <FormSection title="Social links">
          <div className={formGridClass}>
            {socialFields.map(([key, label]) => (
              <Field label={label} key={key}>
                <TextInput value={String(fields[key] ?? '')} onChange={(event) => update(key, event.target.value)} />
              </Field>
            ))}
          </div>
        </FormSection>

        <FormSection title="Card visibility">
          <div className={formGridThreeClass}>
            <Toggle label="Public card visible" checked={Boolean(fields.show_contact_card)} onChange={(checked) => update('show_contact_card', checked)} />
          </div>
        </FormSection>

        <div className={formActionsClass}>
          <a className="manage-button inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60" href={`/student/${studentId}/manage/`}>Cancel</a>
          <button className="manage-button is-primary inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60" type="submit" disabled={saving}><Save size={14} />{saving ? 'Saving…' : 'Save profile'}</button>
        </div>
      </form>
    </ManageShell>
  )
}

export function StudentEditLogin() {
  const studentId = studentIdFromPath()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      const response = await apiFetch<{ redirectPath: string }>(`/api/students/${studentId}/edit-login/`, {
        method: 'POST',
        body: jsonBody({ username, password }),
      })
      window.location.href = new URLSearchParams(window.location.search).get('next') || response.redirectPath
    } catch (reason) {
      setError(displayError(reason))
      setSubmitting(false)
    }
  }

  return (
    <main className="student-login-page">
      <form className="student-login-card" onSubmit={submit}>
        <a href={`/student/${studentId}/contact-card/`}><ArrowLeft size={14} />Back to card</a>
        <span><ShieldCheck size={23} /></span>
        <h1>Manage digital profile</h1>
        <p>Use the profile username and password provided by your organization.</p>
        {error ? <div className="manage-alert flex items-center justify-between gap-3 border border-red-200 rounded-md bg-red-50 p-3 text-red-800 text-xs [&.is-success]:border-emerald-200 [&.is-success]:bg-emerald-50 [&.is-success]:text-emerald-700 [&_.manage-button]:min-h-[30px] [&_.manage-button]:px-2.5 [&_.manage-button]:py-1.5 [&_.manage-button]:text-xs">{error}</div> : null}
        <Field label="Username"><TextInput value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" required /></Field>
        <Field label="Password"><TextInput type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required /></Field>
        <button className="manage-button is-primary inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60" type="submit" disabled={submitting}>{submitting ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </main>
  )
}
