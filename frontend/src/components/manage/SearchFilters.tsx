import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react'
import Search from 'lucide-react/dist/esm/icons/search.js'

const control = 'min-h-11 min-w-0 rounded-xl! border border-border bg-surface px-3 type-supporting! text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60'

export function SearchFilters({ children }: { children: ReactNode }) {
  return <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">{children}</div>
}

type SearchInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'aria-label'> & {
  label: string
}

export function SearchInput({ label, className = '', ...props }: SearchInputProps) {
  return (
    <div className="relative min-w-0 sm:w-80 sm:max-w-full">
      <Search size={17} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
      <input {...props} type="search" aria-label={label} className={`${control} w-full pl-10 ${className}`} />
    </div>
  )
}

type FilterSelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, 'aria-label'> & {
  label: string
}

export function FilterSelect({ label, className = '', ...props }: FilterSelectProps) {
  return (
    <select
      {...props}
      aria-label={label}
      className={`${control} w-full sm:w-48 supports-[appearance:base-select]:[appearance:base-select] supports-[appearance:base-select]:[&::picker(select)]:[appearance:base-select] [&::picker(select)]:mt-1 [&::picker(select)]:rounded-xl [&::picker(select)]:border [&::picker(select)]:border-border [&::picker(select)]:bg-surface [&::picker(select)]:p-1 [&>option]:rounded-lg [&>option]:px-3 [&>option]:py-2 ${className}`}
    />
  )
}
