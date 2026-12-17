import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import Upload from 'lucide-react/dist/esm/icons/upload.js'
import { MediaDropZone } from './MediaDropZone'

export const formGridClass = 'form-grid grid grid-cols-2 gap-3 max-[720px]:grid-cols-1'
export const formGridThreeClass = 'form-grid is-three grid grid-cols-3 gap-3 max-[720px]:grid-cols-1'
export const formActionsClass = 'form-actions sticky bottom-2.5 z-10 mt-3 flex items-center justify-end gap-2 rounded-md border border-(--manage-line) bg-(--manage-surface) p-2'
const controlClass = 'form-control min-h-[42px] w-full rounded-(--t2c-radius-sm) border border-(--manage-line) bg-(--manage-surface) px-2.5 py-2 text-(length:--t2c-text-md) font-normal tracking-normal text-(--manage-ink) placeholder:text-(length:--t2c-text-sm) placeholder:font-normal placeholder:text-(--manage-muted) outline-none focus:border-(--manage-accent) focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--manage-accent)_12%,transparent)]'

export function Field({
  label,
  hint,
  error,
  children,
  wide,
}: {
  label: string
  hint?: string
  error?: string
  children: ReactNode
  wide?: boolean
}) {
  return (
    <label className={`form-field grid min-w-0 content-start gap-[5px] [&_small]:text-(length:--t2c-text-xs) [&_small]:leading-(--t2c-leading-description) [&_small]:text-(--manage-muted)${wide ? ' is-wide col-span-full max-[720px]:col-auto' : ''}`}>
      <span className="form-label text-(length:--t2c-text-sm) font-normal leading-(--t2c-leading-snug) text-(--manage-ink)">{label}</span>
      {children}
      {error ? <small className="form-error text-(--t2c-theme-danger)!">{error}</small> : hint ? <small>{hint}</small> : null}
    </label>
  )
}
export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${controlClass} ${props.className || ''}`} />
}

export function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea rows={4} {...props} className={`${controlClass} min-h-[88px] resize-y ${props.className || ''}`} />
}

export function SelectInput(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`${controlClass} ${props.className || ''}`} />
}

export function Toggle({
  label,
  description,
  checked,
  onChange,
  disabled,
}: {
  label: string
  description?: string
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
}) {
  return (
    <label className="form-toggle-row relative flex min-h-[38px] items-center justify-between gap-3 rounded-[7px] border border-(--manage-line) px-2.5 py-2 text-(length:--t2c-text-sm) font-normal text-(--manage-ink)">
      <span className={description ? 'font-medium' : ''}>{label}{description ? <small className="mt-0.5 block text-(length:--t2c-text-xs) font-normal text-(--manage-muted)">{description}</small> : null}</span>
      <input
        className="peer absolute opacity-0"
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        disabled={disabled}
      />
      <i aria-hidden="true" className="relative h-[17px] w-[30px] shrink-0 rounded-full bg-slate-300 transition-colors after:absolute after:top-[2px] after:left-[2px] after:size-[13px] after:rounded-full after:bg-white after:transition-transform peer-checked:bg-(--manage-accent) peer-checked:after:translate-x-[13px] peer-focus-visible:outline-2 peer-focus-visible:outline-(--manage-accent) motion-reduce:transition-none motion-reduce:after:transition-none" />
    </label>
  )
}

export function FileInput({
  label,
  currentUrl,
  accept,
  onChange,
}: {
  label: string
  currentUrl?: string
  accept?: string
  onChange: (file: File | null) => void
}) {
  return (
    <MediaDropZone accept={accept} onFile={onChange}>
    <label className="form-file flex min-h-[58px] cursor-pointer items-center gap-2.5 rounded-(--t2c-radius-sm) border border-dashed border-(--manage-line) p-2.5 text-(--manage-accent)">
      <Upload size={16} aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <strong className="block text-(length:--t2c-text-sm) font-normal text-(--manage-ink)">{label}</strong>
        <small className="block text-(length:--t2c-text-xs) leading-(--t2c-leading-description) text-(--manage-muted)">{currentUrl ? 'Current file saved. Drop or choose a replacement.' : 'Drop or choose a file to upload.'}</small>
      </span>
      <input
        type="file"
        className="w-[110px] text-(length:--t2c-text-xs) text-(--manage-muted)"
        accept={accept}
        onChange={(event) => onChange(event.target.files?.[0] ?? null)}
      />
    </label>
    </MediaDropZone>
  )
}

export function FormSection({
  title,
  description,
  actions,
  children,
}: {
  title: string
  description?: string
  actions?: ReactNode
  children: ReactNode
}) {
  return (
    <section className="form-section manage-card overflow-hidden [.form-section+&]:mt-3.5 [border-width:0.5px] border-(--manage-line) rounded-md bg-(--manage-surface)">
      <div className="form-section-header flex items-start justify-between gap-3.5 border-b border-(--manage-line) p-3">
        <div>
          <h2 className="m-0 text-(length:--t2c-text-md)">{title}</h2>
          {description ? <p className="mt-1 mb-0 text-(length:--t2c-text-xs) leading-(--t2c-leading-normal) text-(--manage-muted)">{description}</p> : null}
        </div>
        {actions}
      </div>
      <div className="form-section-body p-3">{children}</div>
    </section>
  )
}
