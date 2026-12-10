import type { ReactNode, Ref } from 'react'
import { useId } from 'react'

export function Modal({ dialogRef, title, children }: {
  dialogRef: Ref<HTMLDialogElement>
  title: string
  children: ReactNode
}) {
  const titleId = useId()
  return (
    <dialog ref={dialogRef} aria-labelledby={titleId} className="fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-xl border border-(--manage-line) bg-(--manage-surface) p-6 text-(--manage-ink) shadow-xl backdrop:bg-black/50 motion-safe:transition-[opacity,translate] motion-safe:duration-200 motion-safe:starting:translate-y-2 motion-safe:starting:opacity-0 motion-safe:backdrop:transition-opacity motion-safe:backdrop:duration-200 motion-safe:starting:backdrop:opacity-0">
      <h2 id={titleId} className="mb-4 type-section-title!">{title}</h2>
      {children}
    </dialog>
  )
}
