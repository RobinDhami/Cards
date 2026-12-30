import { useId, useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react'
import { createPortal } from 'react-dom'

export function AnchoredPopover({ anchor, onClose, label, className, width, children }: {
  anchor: RefObject<HTMLElement | null>
  onClose: () => void
  label: string
  className: string
  width: number
  children: ReactNode
}) {
  const panel = useRef<HTMLElement>(null)
  const closeRef = useRef(onClose)
  const id = useId()
  closeRef.current = onClose

  useLayoutEffect(() => {
    const element = panel.current
    const trigger = anchor.current
    if (!element || !trigger) return
    element.id = id
    const owner = trigger.closest<HTMLElement>('[data-anchored-popover]')
    if (owner) element.dataset.anchoredPopoverOwner = owner.id

    function place() {
      if (!element || !trigger) return
      const rect = trigger.getBoundingClientRect()
      const margin = 12
      const gap = 8
      const viewportWidth = document.documentElement.clientWidth
      const viewportHeight = window.innerHeight
      const panelWidth = Math.min(width, viewportWidth - margin * 2)
      const below = Math.max(0, viewportHeight - rect.bottom - gap - margin)
      const above = Math.max(0, rect.top - gap - margin)
      element.style.width = `${panelWidth}px`
      const height = element.getBoundingClientRect().height
      const useAbove = below < height && above > below
      const available = useAbove ? above : below
      const maxHeight = Math.max(0, Math.min(available, viewportHeight - margin * 2))
      const left = Math.max(margin, Math.min(rect.right - panelWidth, viewportWidth - panelWidth - margin))
      const top = useAbove ? rect.top - gap - Math.min(height, maxHeight) : rect.bottom + gap
      Object.assign(element.style, { left: `${left}px`, top: `${Math.max(margin, top)}px`, maxHeight: `${maxHeight}px`, visibility: 'visible' })
    }
    function dismissOutside(event: Event) {
      const target = event.target
      if (target instanceof Element && target.closest<HTMLElement>('[data-anchored-popover]')?.dataset.anchoredPopoverOwner === element?.id) return
      if (target instanceof Node && !element?.contains(target) && !trigger?.contains(target)) closeRef.current()
    }
    function dismissOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      event.stopPropagation()
      closeRef.current()
      trigger?.focus()
    }
    place()
    element.focus({ preventScroll: true })
    const observer = new ResizeObserver(place)
    observer.observe(element)
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    document.addEventListener('pointerdown', dismissOutside, true)
    document.addEventListener('focusin', dismissOutside)
    document.addEventListener('keydown', dismissOnEscape)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
      document.removeEventListener('pointerdown', dismissOutside, true)
      document.removeEventListener('focusin', dismissOutside)
      document.removeEventListener('keydown', dismissOnEscape)
    }
  }, [anchor, id, width])

  return createPortal(<section ref={panel} data-anchored-popover role="dialog" tabIndex={-1} aria-label={label} className={className}
    style={{ position: 'fixed', right: 'auto', bottom: 'auto', visibility: 'hidden', zIndex: 60, overflow: 'auto' }}>
    {children}
  </section>, document.body)
}
