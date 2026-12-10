import type { ReactNode } from 'react'

export function DataTable({ label, columns, empty, children }: {
  label: string
  columns: readonly string[]
  empty?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="w-full max-w-[90rem] overflow-x-auto rounded-xl border border-(--manage-line) bg-(--manage-surface) shadow-none focus-visible:outline-2 focus-visible:outline-primary" tabIndex={0} role="region" aria-label={label}>
      <table aria-label={label} className="w-full min-w-[40rem] border-collapse text-center text-(--manage-ink) type-supporting [&_td]:border-b [&_td]:border-(--manage-line) [&_td]:px-4 [&_td]:py-3 [&_td]:align-middle [&_tr:last-child>td]:border-b-0">
        <thead className="border-b border-(--manage-line) bg-(--manage-page) text-(--manage-ink)">
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col" className="whitespace-nowrap px-4 py-3 text-center! normal-case! tracking-normal! type-table-heading!">{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {empty ? <tr><td colSpan={columns.length} className="text-center text-(--manage-muted)">{empty}</td></tr> : children}
        </tbody>
      </table>
    </div>
  )
}
