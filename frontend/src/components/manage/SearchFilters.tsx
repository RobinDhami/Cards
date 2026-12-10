import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react'
import Search from 'lucide-react/dist/esm/icons/search.js'

const control = 'min-h-11 min-w-0 rounded-lg border border-border bg-surface px-3 type-supporting! text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60'

export function SearchFilters({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-3 p-4 sm:flex-row sm:flex-wrap sm:items-center">{children}</div>
}

type SearchInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'aria-label'> & {
  label: string
}

export function SearchInput({ label, className = '', ...props }: SearchInputProps) {
  return (
    <div className="relative min-w-0 sm:flex-[1_1_16rem]">
      <Search size={17} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
      <input {...props} type="search" aria-label={label} className={`${control} w-full pl-10 ${className}`} />
    </div>
  )
}

type FilterSelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, 'aria-label'> & {
  label: string
}

export function FilterSelect({ label, className = '', ...props }: FilterSelectProps) {
  return <select {...props} aria-label={label} className={`${control} w-full sm:w-auto ${className}`} />
}
