import { useRef } from 'react'
import type { InputHTMLAttributes, ReactNode } from 'react'
import ChevronDown from 'lucide-react/dist/esm/icons/chevron-down.js'
import Search from 'lucide-react/dist/esm/icons/search.js'

const control = 'min-h-11 min-w-0 rounded-(--t2c-radius-button)! border border-(--manage-line) bg-(--manage-surface) px-3 type-supporting! text-(--manage-ink) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60'

export function SearchFilters({ children }: { children: ReactNode }) {
  return <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:[&>details:nth-child(2)]:ml-auto">{children}</div>
}

type SearchInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'aria-label'> & {
  label: string
  containerClassName?: string
}

export function SearchInput({ label, className = '', containerClassName = '', ...props }: SearchInputProps) {
  return (
    <div className={`relative min-w-0 sm:w-80 sm:max-w-full ${containerClassName}`}>
      <Search size={17} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-(--manage-muted)" />
      <input {...props} type="search" aria-label={label} className={`${control} w-full pl-10 ${className}`} />
    </div>
  )
}

export function FilterSelect<T extends string>({ label, value, options, onChange }: {
  label: string
  value: T
  options: readonly (readonly [T, string])[]
  onChange: (value: T) => void
}) {
  const dropdown = useRef<HTMLDetailsElement>(null)
  const trigger = useRef<HTMLElement>(null)
  function close(restoreFocus: boolean) {
    if (dropdown.current) dropdown.current.open = false
    if (restoreFocus) trigger.current?.focus()
  }
  const selected = options.find(([key]) => key === value)?.[1] ?? label
  return (
    <details ref={dropdown} className="group relative w-full sm:w-48"
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) close(false) }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && dropdown.current?.open) {
          event.stopPropagation()
          close(true)
        }
      }}>
      <summary ref={trigger} aria-label={`${label}: ${selected}`} className={`${control} flex cursor-pointer list-none items-center justify-between gap-2 [&::-webkit-details-marker]:hidden`}>
        <span className="truncate">{selected}</span><ChevronDown size={16} aria-hidden="true" className="shrink-0 motion-safe:transition-transform group-open:rotate-180" />
      </summary>
      <div role="group" aria-label={label} className="absolute inset-x-0 top-full z-30 mt-1 grid max-h-64 gap-1 overflow-y-auto rounded-xl border border-(--manage-line) bg-(--manage-surface) p-1 shadow-lg motion-safe:transition-[opacity,translate] motion-safe:duration-150 motion-safe:starting:-translate-y-1 motion-safe:starting:opacity-0">
        {options.map(([key, name]) => (
          <button key={key} type="button" aria-pressed={key === value}
            className="rounded-lg px-3 py-2 text-left text-(--manage-ink) type-supporting! hover:bg-primary hover:text-primary-foreground focus-visible:bg-primary focus-visible:text-primary-foreground aria-pressed:bg-(--manage-page)"
            onClick={() => { onChange(key); close(true) }}>{name}</button>
        ))}
      </div>
    </details>
  )
}
