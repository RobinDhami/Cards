import type { ReactNode } from 'react'

export function DataTable({ label, columns, empty, children }: {
  label: string
  columns: readonly string[]
  empty?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-surface focus-visible:outline-2 focus-visible:outline-primary" tabIndex={0} role="region" aria-label={label}>
      <table aria-label={label} className="w-full min-w-max border-collapse text-left text-foreground type-supporting [&_td]:border-b [&_td]:border-border [&_td]:px-4 [&_td]:py-3 [&_td]:align-middle [&_tr:last-child>td]:border-b-0">
        <thead className="border-y border-border bg-surface-subtle text-foreground">
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col" className="whitespace-nowrap px-4 py-3 text-center! normal-case! tracking-normal! type-supporting!">{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {empty ? <tr><td colSpan={columns.length} className="text-center text-muted">{empty}</td></tr> : children}
        </tbody>
      </table>
    </div>
  )
}
