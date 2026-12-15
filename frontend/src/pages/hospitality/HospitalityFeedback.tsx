import { useCallback, useEffect, useMemo, useState } from 'react'
import AlertTriangle from 'lucide-react/dist/esm/icons/triangle-alert.js'
import CalendarDays from 'lucide-react/dist/esm/icons/calendar-days.js'
import LockKeyhole from 'lucide-react/dist/esm/icons/lock-keyhole.js'
import Mail from 'lucide-react/dist/esm/icons/mail.js'
import MessageSquare from 'lucide-react/dist/esm/icons/message-square.js'
import Phone from 'lucide-react/dist/esm/icons/phone.js'
import Star from 'lucide-react/dist/esm/icons/star.js'
import UserRound from 'lucide-react/dist/esm/icons/user-round.js'
import { apiFetch, displayError, jsonBody, queryString } from '../../lib/api'
import { organizationWorkspaceHref } from '../../lib/organizationRoute'
import { FilterSelect } from '../../components/manage/SearchFilters'

const feedbackStyleFeedbackStars = "[color:#d5dde9] [white-space:nowrap] [&_span]:[color:#f2ab13]"
const feedbackStyleFeedbackPage = "[display:grid] [gap:16px] [min-width:0] [color:#102644]"
const feedbackStyleFeedbackHeading = "[display:flex] [align-items:flex-start] [justify-content:space-between] [gap:16px] [&_h1]:[margin:0] [&_p]:[margin:5px_0_0] [&_p]:[color:#64748b] "
const feedbackStyleFeedbackMetrics = "[display:grid] [grid-template-columns:repeat(3,minmax(0,1fr))] [gap:13px] [&_article]:[display:flex] [&_article]:[min-width:0] [&_article]:[gap:14px] [&_article]:[border:1px_solid_#dfe6ef] [&_article]:[border-radius:11px] [&_article]:[background:#fff] [&_article]:[padding:16px] [&_article>div]:[display:grid] [&_article>div]:[min-width:0] [&_article>div]:[gap:3px] [&_small]:[color:#5f718b] [&_strong]:[color:#102644] [&_p]:[margin:0] [&_p]:[color:#7a8aa0] [@media(max-width:720px)]:[grid-template-columns:1fr] [@media(max-width:720px)]:[&_article]:[padding:13px]"
const feedbackStyleFeedbackMetricIcon = "[display:grid] [width:42px] [height:42px] [flex:none] [place-items:center] [border-radius:50%] [&.is-blue]:[background:#e8f1ff] [&.is-blue]:[color:#1462e9] [&.is-green]:[background:#e5f8ef] [&.is-green]:[color:#168b57] [&.is-amber]:[background:#fff1dd] [&.is-amber]:[color:#c27500]"
const feedbackStyleFeedbackWorkspace = "[display:grid] [grid-template-columns:minmax(0,1.35fr)_minmax(330px,.85fr)] [gap:13px] [align-items:start] [@media(max-width:1050px)]:[grid-template-columns:1fr]"
const feedbackStyleFeedbackInbox = "[min-width:0] [border:1px_solid_#dfe6ef] [border-radius:11px] [background:#fff]"
const feedbackStyleFeedbackFilters = "flex flex-wrap items-center gap-2 border-b border-(--manage-line) p-3 [&>.feedback-status-tabs]:mr-auto"
const feedbackStyleFeedbackStatusTabs = "[display:flex] [min-width:0] [gap:5px] [margin-right:auto] [&_button]:[display:flex] [&_button]:[align-items:center] [&_button]:[gap:4px] [&_button]:[border:1px_solid_#dfe6ef] [&_button]:[border-radius:8px] [&_button]:[background:#fff] [&_button]:[padding:8px_10px] [&_button]:[color:#52657f] [&_button]:[cursor:pointer] [&_button.is-active]:[border-color:#1462ef] [&_button.is-active]:[background:#1462ef] [&_button.is-active]:[color:#fff] [@media(max-width:1050px)]:[width:100%] [@media(max-width:1050px)]:[overflow-x:auto] [@media(max-width:1050px)]:[&_button]:[flex:none]"
const feedbackStyleFeedbackList = "[display:grid] [transition:opacity_.15s] [&.is-loading]:[opacity:.55] [@media(prefers-reduced-motion:reduce)]:[transition:none]"
const feedbackStyleFeedbackRow = "[display:grid] [width:100%] [grid-template-columns:44px_minmax(0,1fr)_auto] [gap:12px] [align-items:center] [border:0] [border-top:1px_solid_#edf1f6] [background:#fff] [padding:14px] [text-align:left] [cursor:pointer] [&:first-child]:[border-top:0] [&:hover]:[background:#f9fbff] [&.is-selected]:[background:#f2f7ff] [&.is-selected]:[box-shadow:inset_0_0_0_1px_#7aa9fb] [@media(max-width:720px)]:[grid-template-columns:38px_minmax(0,1fr)]"
const feedbackStyleFeedbackAvatar = "[display:grid] [width:42px] [height:42px] [place-items:center] [border-radius:50%] [background:#eaf2ff] [color:#1462e9] [@media(max-width:720px)]:[width:38px] [@media(max-width:720px)]:[height:38px]"
const feedbackStyleFeedbackRowCopy = "[display:grid] [min-width:0] [gap:3px] [&_strong]:[color:#1e3451] [&>span:last-child]:[overflow:hidden] [&>span:last-child]:[color:#64758e] [&>span:last-child]:[text-overflow:ellipsis] [&>span:last-child]:[white-space:nowrap] [@media(max-width:720px)]:[&>span:last-child]:[white-space:normal]"
const feedbackStyleFeedbackRowMeta = "[display:grid] [justify-items:end] [gap:8px] [&_time]:[color:#71829a] [&_em]:[border-radius:99px] [&_em]:[padding:5px_9px] [&_em]:[font-style:normal] [&_em.is-new]:[background:#fff0d8] [&_em.is-new]:[color:#a65f00] [&_em.is-in_progress]:[background:#eaf2ff] [&_em.is-in_progress]:[color:#185fca] [&_em.is-resolved]:[background:#e2f7ec] [&_em.is-resolved]:[color:#147b4d] [@media(max-width:720px)]:[display:flex] [@media(max-width:720px)]:[grid-column:2] [@media(max-width:720px)]:[align-items:center] [@media(max-width:720px)]:[justify-content:space-between]"
const feedbackStyleFeedbackEmpty = "[display:grid] [min-height:220px] [place-items:center] [align-content:center] [gap:6px] [padding:24px] [color:#7b8ba0] [text-align:center] [&_h2]:[margin:3px_0_0] [&_h2]:[color:#2b405c] [&_p]:[max-width:300px] [&_p]:[margin:0] "
const feedbackStyleFeedbackDetailColumn = "[display:grid] [gap:12px] [min-width:0]"
const feedbackStyleFeedbackDetail = "[min-width:0] [border:1px_solid_#dfe6ef] [border-radius:11px] [background:#fff] [&_select]:[min-height:36px] [&_select]:[border:1px_solid_#d8e1ed] [&_select]:[border-radius:8px] [&_select]:[background:#fff] [&_select]:[padding:0_28px_0_10px] [&_select]:[color:#233a58] [position:sticky] [top:88px] [padding:16px] [&>header]:[display:flex] [&>header]:[align-items:center] [&>header]:[gap:10px] [&>header]:[border-bottom:1px_solid_#e8edf4] [&>header]:[padding-bottom:14px] [&_h2]:[margin:0_0_3px] [&_blockquote]:[margin:16px_0] [&_blockquote]:[color:#263d5a] [@media(max-width:1050px)]:[position:static] [@media(max-width:720px)]:[padding:14px]"
const feedbackStyleFeedbackPrivate = "[display:flex] [align-items:center] [gap:4px] [margin-left:auto] [border-radius:99px] [background:#eaf2ff] [padding:5px_8px] [color:#1462e9] "
const feedbackStyleFeedbackContext = "[display:flex] [flex-wrap:wrap] [gap:12px] [border-bottom:1px_solid_#e8edf4] [padding-bottom:15px] [color:#6a7b92] [&_span]:[display:flex] [&_span]:[align-items:center] [&_span]:[gap:5px]"
const feedbackStyleFeedbackContact = "[display:grid] [gap:7px] [border-bottom:1px_solid_#e8edf4] [padding:14px_0] [&_a]:[display:flex] [&_a]:[align-items:center] [&_a]:[gap:6px] [&_a]:[color:#145fe2] [&_a]:[text-decoration:none]"
const feedbackStyleFeedbackNoContact = "[border-bottom:1px_solid_#e8edf4] [margin:0] [padding:14px_0] [color:#71829a] "
const feedbackStyleFeedbackDetailForm = "[display:grid] [gap:11px] [padding-top:14px] [&_label]:[display:grid] [&_label]:[gap:6px] [&_label]:[color:#263d5a] [&_label>span]:[color:#8290a3] [&_textarea]:[min-height:96px] [&_textarea]:[resize:vertical] [&_textarea]:[border:1px_solid_#d8e1ed] [&_textarea]:[border-radius:8px] [&_textarea]:[padding:10px] [&_textarea]:[color:#233a58] [&_label>small]:[justify-self:end] [&_label>small]:[color:#8593a6] "
const feedbackStyleFeedbackNotice = "[margin:0] [color:#158251] [text-align:center]"
const feedbackStyleFeedbackGoogleSeparate = "[display:grid] [min-width:0] [gap:10px] [border:1px_solid_#dfe6ef] [border-radius:11px] [background:#fff] [padding:14px] [&_strong]:[color:#203550] [&_p]:[margin:4px_0_0] [&_p]:[color:#71829a] [&_.manage-button]:[justify-content:center] [&_.manage-button]:[text-decoration:none]"

const workspaceStyleManageButton = "[.hospitality-feedback>&.is-primary]:[justify-content:center] [.hospitality-feedback>&.is-primary]:[background:#0b4bcb] [.hospitality-feedback>&.is-primary]:[color:#fff]"

type FeedbackStatus = 'new' | 'in_progress' | 'resolved'
type FeedbackEntry = {
  id: number
  rating: number
  comment: string
  status: FeedbackStatus
  touchpoint_source: string
  contact_name: string
  contact_email: string
  contact_phone: string
  internal_note: string
  created_at: string
  updated_at: string
}
type FeedbackResponse = {
  feedback: FeedbackEntry[]
  summary: {
    count: number
    average: number | null
    unresolved: number
    statusCounts: Record<FeedbackStatus, number>
  }
}

const statusLabels: Record<FeedbackStatus, string> = {
  new: 'New',
  in_progress: 'In progress',
  resolved: 'Resolved',
}
const sourceLabels: Record<string, string> = {
  public_profile: 'Public profile',
  qr_code: 'QR code',
  nfc_card: 'NFC card',
  menu: 'Public menu',
}

function Stars({ rating }: { rating: number }) {
  return <span className={`feedback-stars ${feedbackStyleFeedbackStars}`} aria-label={`${rating} out of 5 stars`}>
    <span>{'★'.repeat(rating)}</span>{'★'.repeat(5 - rating)}
  </span>
}

function feedbackDate(value: string, withTime = false) {
  return new Intl.DateTimeFormat(undefined, withTime
    ? { dateStyle: 'medium', timeStyle: 'short' }
    : { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value))
}

export function HospitalityFeedback({ organizationId, googleReviewUrl }: { organizationId: number; googleReviewUrl: string }) {
  const [data, setData] = useState<FeedbackResponse | null>(null)
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [status, setStatus] = useState<'all' | FeedbackStatus>('all')
  const [rating, setRating] = useState('all')
  const [days, setDays] = useState('30')
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await apiFetch<FeedbackResponse>(
        `/api/organizations/${organizationId}/venue/feedback/${queryString({ status, rating, days })}`,
      )
      setData(response)
      setSelectedId((current) => response.feedback.some((entry) => entry.id === current)
        ? current
        : response.feedback[0]?.id ?? null)
    } catch (reason) {
      setError(displayError(reason))
    } finally {
      setLoading(false)
    }
  }, [days, organizationId, rating, status])

  useEffect(() => { void load() }, [load])
  const selected = useMemo(
    () => data?.feedback.find((entry) => entry.id === selectedId) ?? null,
    [data?.feedback, selectedId],
  )
  useEffect(() => { setNote(selected?.internal_note ?? ''); setNotice('') }, [selected?.id, selected?.internal_note])

  async function updateFeedback(changes: Partial<Pick<FeedbackEntry, 'status' | 'internal_note'>>) {
    if (!selected) return
    setSaving(true); setError(''); setNotice('')
    try {
      await apiFetch(`/api/organizations/${organizationId}/venue/feedback/`, {
        method: 'PATCH',
        body: jsonBody({ id: selected.id, ...changes }),
      })
      await load()
      setNotice(changes.internal_note !== undefined ? 'Internal note saved.' : 'Status updated.')
    } catch (reason) {
      setError(displayError(reason))
    } finally {
      setSaving(false)
    }
  }

  if (!data && loading) return null

  const summary = data?.summary ?? { count: 0, average: null, unresolved: 0, statusCounts: { new: 0, in_progress: 0, resolved: 0 } }
  const statusOptions: Array<'all' | FeedbackStatus> = ['all', 'new', 'in_progress', 'resolved']

  return <div className={`feedback-page type-supporting text-(--manage-ink) [&_small]:text-(--manage-muted)! [&_p]:text-(--manage-muted)! [&_strong]:text-(--manage-ink)! ${feedbackStyleFeedbackPage}`}>
    <header className={`feedback-heading ${feedbackStyleFeedbackHeading}`}>
      <div><h1 className="type-card-title!">Customer Feedback</h1></div>
    </header>

    {error ? <div className="manage-alert flex items-center justify-between gap-3 border border-red-200 rounded-md bg-red-50 p-3 text-red-800 type-caption! [&.is-success]:border-emerald-200 [&.is-success]:bg-emerald-50 [&.is-success]:text-emerald-700 [&_.manage-button]:min-h-[30px] [&_.manage-button]:px-2.5 [&_.manage-button]:py-1.5 [&_.manage-button]:type-caption!" role="alert">{error}</div> : null}
    <section className={`feedback-metrics [&>article]:border-(--manage-line)! [&>article]:bg-(--manage-surface)! ${feedbackStyleFeedbackMetrics}`} aria-label="Feedback summary">
      <article><span className={`feedback-metric-icon is-blue ${feedbackStyleFeedbackMetricIcon}`}><MessageSquare size={21} /></span><div><small className="type-supporting">Feedback received</small><strong className="type-card-title tabular-nums">{summary.count}</strong></div></article>
      <article><span className={`feedback-metric-icon is-green ${feedbackStyleFeedbackMetricIcon}`}><Star size={21} /></span><div><small className="type-supporting">Average rating</small><strong className="type-card-title tabular-nums">{summary.average === null ? 'No ratings yet' : `${Number(summary.average).toFixed(1)} / 5`}</strong></div></article>
      <article><span className={`feedback-metric-icon is-amber ${feedbackStyleFeedbackMetricIcon}`}><AlertTriangle size={21} /></span><div><small className="type-supporting">Needs attention</small><strong className="type-card-title tabular-nums">{summary.unresolved}</strong></div></article>
    </section>

    <div className={`feedback-workspace ${feedbackStyleFeedbackWorkspace}`}>
      <section className={`feedback-inbox border-(--manage-line)! bg-(--manage-surface)! text-(--manage-ink)! shadow-none! ${feedbackStyleFeedbackInbox}`}>
        <div className={`feedback-filters border-(--manage-line)! ${feedbackStyleFeedbackFilters}`}>
          <div className={`feedback-status-tabs ${feedbackStyleFeedbackStatusTabs}`} aria-label="Filter by status">
            {statusOptions.map((option) => <button type="button" key={option} className={status === option ? 'type-supporting! is-active' : 'type-supporting!'} onClick={() => setStatus(option)}>
              {option === 'all' ? 'All' : statusLabels[option]} <span>{option === 'all' ? summary.count : summary.statusCounts[option]}</span>
            </button>)}
          </div>
          <FilterSelect label="Rating" value={rating} onChange={setRating} options={[[ 'all', 'All ratings'], ...[5, 4, 3, 2, 1].map((value) => [String(value), `${value} ${value === 1 ? 'star' : 'stars'}`] as const)]} />
          <FilterSelect label="Submission date" value={days} onChange={setDays} options={[[ '7', 'Last 7 days'], ['30', 'Last 30 days'], ['90', 'Last 90 days'], ['all', 'All time']]} />
        </div>
        <div className={`feedback-list ${loading ? 'is-loading' : ''} ${feedbackStyleFeedbackList}`} aria-live="polite">
          {data?.feedback.length ? data.feedback.map((entry) => <button type="button" key={entry.id} className={`feedback-row border-(--manage-line)! bg-(--manage-surface)! hover:bg-(--manage-selected)! [&.is-selected]:bg-(--manage-selected)! [&.is-selected]:ring-1 [&.is-selected]:ring-inset [&.is-selected]:ring-(--manage-accent) ${selectedId === entry.id ? 'is-selected' : ''} ${feedbackStyleFeedbackRow}`} onClick={() => setSelectedId(entry.id)}>
            <span className={`feedback-avatar ${feedbackStyleFeedbackAvatar}`}><UserRound size={21} /></span>
            <span className={`feedback-row-copy ${feedbackStyleFeedbackRowCopy}`}><span className="type-supporting">{entry.contact_name || 'Anonymous customer'}</span><Stars rating={entry.rating} /><span>{entry.comment || 'Rating only; no message provided.'}</span></span>
            <span className={`feedback-row-meta [&>time]:text-(--manage-muted)! ${feedbackStyleFeedbackRowMeta}`}><time className="type-caption" dateTime={entry.created_at}>{feedbackDate(entry.created_at)}</time><em className={`type-caption is-${entry.status}`}>{statusLabels[entry.status]}</em></span>
          </button>) : <div className={`feedback-empty ${feedbackStyleFeedbackEmpty}`}>
            <MessageSquare size={28} /><h2 className="type-supporting">{summary.count ? 'No feedback matches these filters' : 'No feedback yet'}</h2>
          </div>}
        </div>
      </section>

      <div className={`feedback-detail-column ${feedbackStyleFeedbackDetailColumn}`}>
        <aside className={`feedback-detail border-(--manage-line)! bg-(--manage-surface)! text-(--manage-ink)! shadow-none! ${feedbackStyleFeedbackDetail}`} aria-label="Selected feedback details">
          {selected ? <>
          <header><span className={`feedback-avatar ${feedbackStyleFeedbackAvatar}`}><UserRound size={22} /></span><div><h2 className="type-card-title">{selected.contact_name || 'Anonymous customer'}</h2><Stars rating={selected.rating} /></div><span className={`feedback-private ${feedbackStyleFeedbackPrivate}`}><LockKeyhole size={12} /> Private</span></header>
          <blockquote>{selected.comment || 'Rating only; no message provided.'}</blockquote>
          <div className={`feedback-context border-(--manage-line)! ${feedbackStyleFeedbackContext}`}><span><CalendarDays size={15} /> {feedbackDate(selected.created_at, true)}</span>{selected.touchpoint_source ? <span>{sourceLabels[selected.touchpoint_source] || selected.touchpoint_source}</span> : null}</div>
          {(selected.contact_email || selected.contact_phone) ? <div className={`feedback-contact border-(--manage-line)! ${feedbackStyleFeedbackContact}`}><strong className="type-supporting!">Customer shared contact details</strong>{selected.contact_email ? <a href={`mailto:${selected.contact_email}`}><Mail size={14} /> {selected.contact_email}</a> : null}{selected.contact_phone ? <a href={`tel:${selected.contact_phone}`}><Phone size={14} /> {selected.contact_phone}</a> : null}</div> : <p className={(`feedback-no-contact border-(--manage-line)! ${feedbackStyleFeedbackNoContact}`) + " type-body!"}>No contact method was provided. This feedback remains anonymous.</p>}
          <div className={`feedback-detail-form ${feedbackStyleFeedbackDetailForm}`}>
            <label className="type-label!">Status<select value={selected.status} disabled={saving} onChange={(event) => void updateFeedback({ status: event.target.value as FeedbackStatus })}>{Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
            <label className="type-label!">Internal note <span>Only your team can see this</span><textarea maxLength={5000} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Add a note for your team (not visible to customers)…" /><small className="type-caption!">{note.length}/5000</small></label>
            <button className={`manage-button is-primary  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 type-label! text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton}`} type="button" disabled={saving || note === selected.internal_note} onClick={() => void updateFeedback({ internal_note: note })}>{saving ? 'Saving…' : 'Save note'}</button>
            {notice ? <p className={(`feedback-notice ${feedbackStyleFeedbackNotice}`) + " type-body!"} role="status">{notice}</p> : null}
          </div>
          </> : <div className={`feedback-empty ${feedbackStyleFeedbackEmpty}`}><LockKeyhole size={28} /><h2 className="type-supporting">Select feedback</h2></div>}
        </aside>
        <aside className={`feedback-google-separate border-(--manage-line)! bg-(--manage-surface)! text-(--manage-ink)! shadow-none! ${feedbackStyleFeedbackGoogleSeparate}`}>
          <h2 className="type-card-title">Google reviews</h2>
          {googleReviewUrl
            ? <a className={`manage-button  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 type-label! text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton}`} href={googleReviewUrl} target="_blank" rel="noreferrer">Open Google review page</a>
            : <a className={`manage-button  inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 type-label! text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60 ${workspaceStyleManageButton}`} href={organizationWorkspaceHref(organizationId, 'profile')}>Add Google review link</a>}
        </aside>
      </div>
    </div>
  </div>
}
