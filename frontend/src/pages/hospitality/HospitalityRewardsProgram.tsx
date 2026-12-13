import { useEffect, useMemo, useState } from 'react'
import Gift from 'lucide-react/dist/esm/icons/gift.js'
import Save from 'lucide-react/dist/esm/icons/save.js'
import ShieldCheck from 'lucide-react/dist/esm/icons/shield-check.js'
import { Field, SelectInput, TextInput } from '../../components/manage/FormControls'
import { ApiError, apiFetch, displayError, jsonBody } from '../../lib/api'
import { notify } from '../../lib/notices'

const rewardsProgramIntro = "flex items-start gap-[13px] p-[18px]"
const rewardsProgramIcon = "grid size-[42px] shrink-0 place-items-center rounded-lg bg-primary-soft text-primary"
const rewardsProgramLayout = "grid items-start gap-[18px] min-[851px]:grid-cols-[minmax(0,1fr)_300px]"
const rewardsProgramForm = "p-4 sm:p-5"
const rewardsProgramFormHeader = "mb-5 flex flex-col justify-between gap-4 sm:flex-row"
const rewardsProgramToggle = "inline-flex shrink-0 items-center gap-2 self-start whitespace-nowrap text-sm font-bold text-success"
const rewardsProgramFooter = "mt-5 flex flex-col items-start justify-between gap-4 border-t border-(--manage-line) pt-4 text-xs text-(--manage-muted) sm:flex-row sm:items-center"
const rewardsProgramPreview = "bg-[linear-gradient(145deg,var(--manage-surface),var(--manage-surface-subtle))] p-5"

type ProgramType = 'rewards' | 'points' | 'stamps'
type RewardsProgram = { isActive: boolean; programType: ProgramType; rewardRatePercent: string; minimumOrderAmount: string; maxRedemptionPercent: string; rewardLabel: string; pointsPerCurrency: string; pointsToReward: number; stampGoal: number; stampRewardLabel: string; expiryDays: number | null }
const blankProgram: RewardsProgram = { isActive: false, programType: 'rewards', rewardRatePercent: '5.00', minimumOrderAmount: '0.00', maxRedemptionPercent: '20.00', rewardLabel: 'Rewards balance', pointsPerCurrency: '1.00', pointsToReward: 100, stampGoal: 5, stampRewardLabel: 'Free reward', expiryDays: 180 }
const programCopy: Record<ProgramType, { title: string; hint: string }> = {
  rewards: { title: 'Spend rewards', hint: 'Customers earn a cash balance based on their bill.' },
  points: { title: 'Points', hint: 'Customers collect points and exchange them for a reward.' },
  stamps: { title: 'Stamps', hint: 'Customers collect one stamp per qualifying visit.' },
}

export function HospitalityRewardsProgram({ organizationId }: { organizationId: number }) {
  const [saved, setSaved] = useState<RewardsProgram | null>(null)
  const [draft, setDraft] = useState<RewardsProgram>(blankProgram)
  const [status, setStatus] = useState<'loading' | 'saving' | 'saved' | 'error'>('loading')
  const [message, setMessage] = useState('')
  const changed = useMemo(() => JSON.stringify(draft) !== JSON.stringify(saved), [draft, saved])

  useEffect(() => {
    let active = true
    void apiFetch<{ rewardsProgram?: RewardsProgram }>(`/api/organizations/${organizationId}/venue/settings/`)
      .then((payload) => {
        if (!active) return
        const program = { ...blankProgram, ...(payload.rewardsProgram || {}) }
        setSaved(program)
        setDraft(program)
        setStatus('saved')
      })
      .catch((reason) => {
        if (active) {
          setStatus('error')
          setMessage(displayError(reason))
        }
      })
    return () => { active = false }
  }, [organizationId])

  async function save(resetExistingBalances = false) {
    if (!changed || status === 'saving') return
    setStatus('saving')
    setMessage('')
    try {
      const response = await apiFetch<{ rewardsProgram: RewardsProgram }>(`/api/organizations/${organizationId}/venue/settings/`, {
        method: 'PATCH',
        body: jsonBody({ action: 'rewards_program', ...draft, expiryDays: draft.expiryDays || null, resetExistingBalances }),
      })
      const program = { ...blankProgram, ...response.rewardsProgram }
      setSaved(program)
      setDraft(program)
      setStatus('saved')
      setMessage('Loyalty program saved.')
      notify({ kind: 'success', title: 'Loyalty program saved', message: 'Your changes are now active for customers and staff.' })
    } catch (reason) {
      if (reason instanceof ApiError && reason.status === 409 && window.confirm('Some members still have a balance in the current loyalty system. Changing systems will reset those balances but keep the transaction history. Continue?')) {
        setStatus('saved')
        await save(true)
        return
      }
      setStatus('error')
      setMessage(displayError(reason))
    }
  }

  if (status === 'loading') return null
  const copy = programCopy[draft.programType]

  return (
    <section className="grid gap-[18px]">
      <div className={`${rewardsProgramIntro} manage-card`}>
        <span className={rewardsProgramIcon}><Gift size={22} /></span>
        <div>
          <h2 className="m-0 type-card-title! text-(--manage-ink)">Loyalty program</h2>
          <p className="mt-1 mb-0 text-xs leading-[1.45] text-(--manage-muted)">Choose one simple earning system for customers and staff. You will be warned before a system change can reset any existing balance.</p>
        </div>
      </div>
      <div className={rewardsProgramLayout}>
        <form className={`${rewardsProgramForm} manage-card`} onSubmit={(event) => { event.preventDefault(); void save() }}>
          <header className={rewardsProgramFormHeader}>
            <div>
              <h2 className="m-0 type-card-title! text-(--manage-ink)">{copy.title}</h2>
              <p className="mt-1 mb-0 text-xs leading-[1.45] text-(--manage-muted)">{copy.hint}</p>
            </div>
            <label className={rewardsProgramToggle}>
              <input className="size-[18px] accent-success" type="checkbox" checked={draft.isActive} onChange={(event) => setDraft({ ...draft, isActive: event.target.checked })} />
              <span>{draft.isActive ? 'Active' : 'Paused'}</span>
            </label>
          </header>
          <div className="form-grid">
            <Field label="Loyalty system" wide>
              <SelectInput value={draft.programType} onChange={(event) => setDraft({ ...draft, programType: event.target.value as ProgramType })}>
                <option value="rewards">Spend rewards</option>
                <option value="points">Points</option>
                <option value="stamps">Stamps</option>
              </SelectInput>
            </Field>
            {draft.programType === 'rewards' ? (
              <>
                <Field label="Customer-facing label" wide><TextInput maxLength={80} value={draft.rewardLabel} onChange={(event) => setDraft({ ...draft, rewardLabel: event.target.value })} placeholder="Rewards balance" /></Field>
                <Field label="Reward rate (%)"><TextInput type="number" min="0.01" max="100" step="0.01" value={draft.rewardRatePercent} onChange={(event) => setDraft({ ...draft, rewardRatePercent: event.target.value })} /></Field>
                <Field label="Maximum redemption per bill (%)"><TextInput type="number" min="0" max="100" step="0.01" value={draft.maxRedemptionPercent} onChange={(event) => setDraft({ ...draft, maxRedemptionPercent: event.target.value })} /></Field>
              </>
            ) : null}
            {draft.programType === 'points' ? (
              <>
                <Field label="Points per Rs. spent"><TextInput type="number" min="0.01" step="0.01" value={draft.pointsPerCurrency} onChange={(event) => setDraft({ ...draft, pointsPerCurrency: event.target.value })} /></Field>
                <Field label="Points required for a reward"><TextInput type="number" min="1" step="1" value={draft.pointsToReward} onChange={(event) => setDraft({ ...draft, pointsToReward: Number(event.target.value) })} /></Field>
                <Field label="Reward name" wide><TextInput maxLength={80} value={draft.rewardLabel} onChange={(event) => setDraft({ ...draft, rewardLabel: event.target.value })} placeholder="Free coffee" /></Field>
              </>
            ) : null}
            {draft.programType === 'stamps' ? (
              <>
                <Field label="Stamps required"><TextInput type="number" min="1" max="50" step="1" value={draft.stampGoal} onChange={(event) => setDraft({ ...draft, stampGoal: Number(event.target.value) })} /></Field>
                <Field label="Reward after stamps"><TextInput maxLength={80} value={draft.stampRewardLabel} onChange={(event) => setDraft({ ...draft, stampRewardLabel: event.target.value })} placeholder="Free coffee" /></Field>
              </>
            ) : null}
            <Field label="Minimum eligible bill (Rs.)"><TextInput type="number" min="0" step="0.01" value={draft.minimumOrderAmount} onChange={(event) => setDraft({ ...draft, minimumOrderAmount: event.target.value })} /></Field>
            {draft.programType !== 'stamps' ? <Field label="Expiry (days)"><TextInput type="number" min="1" max="3650" value={draft.expiryDays ?? ''} onChange={(event) => setDraft({ ...draft, expiryDays: event.target.value ? Number(event.target.value) : null })} /></Field> : null}
          </div>
          <footer className={rewardsProgramFooter}>
            <div>{message ? <span className={status === 'error' ? 'text-danger' : ''} role={status === 'error' ? 'alert' : 'status'}>{message}</span> : null}</div>
            <button className="manage-button is-primary inline-flex min-h-8 items-center justify-center gap-2 rounded border border-(--manage-line) bg-(--manage-surface) px-3 py-1.5 text-sm font-normal text-(--manage-ink) no-underline cursor-pointer [&.is-primary]:border-(--manage-accent) [&.is-primary]:bg-(--manage-accent) [&.is-primary]:text-white [&.is-danger]:border-red-200 [&.is-danger]:text-red-700 disabled:cursor-wait disabled:opacity-60" disabled={!changed || status === 'saving'}>
              <Save size={14} />
              {status === 'saving' ? 'Saving…' : 'Save program'}
            </button>
          </footer>
        </form>
        <aside className={`${rewardsProgramPreview} manage-card`}>
          <span className={`${rewardsProgramIcon} mb-[18px]`}><ShieldCheck size={20} /></span>
          <small className="block text-[10px] font-extrabold tracking-[0.1em] text-(--manage-muted)">CUSTOMER EXAMPLE</small>
          <h3 className="mt-2 mb-1 type-card-title! text-(--manage-ink)">{draft.programType === 'stamps' ? draft.stampRewardLabel : draft.rewardLabel}</h3>
          <strong className="text-[30px] text-success">{draft.programType === 'stamps' ? `${draft.stampGoal} stamps` : draft.programType === 'points' ? `${draft.pointsToReward} points` : 'Rs. 60.00'}</strong>
          <p className="mt-0 mb-0 text-xs leading-[1.45] text-(--manage-muted)">
            {draft.programType === 'stamps'
              ? `Collect ${draft.stampGoal} stamps to earn ${draft.stampRewardLabel || 'a reward'}`
              : draft.programType === 'points'
                ? `Earn ${draft.pointsPerCurrency || '0'} points for every rupee spent`
                : `On a Rs. 1,200 eligible bill, the customer earns Rs. ${((Number(draft.rewardRatePercent || 0) / 100) * 1200).toFixed(2)}.`}
          </p>
        </aside>
      </div>
    </section>
  )
}
