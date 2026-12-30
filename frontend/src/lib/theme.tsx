import { useSyncExternalStore } from 'react'
import Moon from 'lucide-react/dist/esm/icons/moon.js'
import Sun from 'lucide-react/dist/esm/icons/sun.js'

const key = 'tap2connect:hospitality-theme'
const listeners = new Set<() => void>()
let dark = false
let transitionTimer: ReturnType<typeof setTimeout> | undefined

export function initializeTheme() {
  try { dark = localStorage.getItem(key) === 'dark' } catch { /* Storage can be unavailable. */ }
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  window.addEventListener('storage', (event) => {
    if (event.key === key) applyTheme(event.newValue === 'dark', false)
  })
}

function applyTheme(next: boolean, animate: boolean) {
  if (next === dark) return
  const root = document.documentElement
  if (animate) {
    root.classList.add('theme-transition')
    clearTimeout(transitionTimer)
    transitionTimer = setTimeout(() => root.classList.remove('theme-transition'), 350)
    // Resolve the old colors before changing the theme.
    void root.offsetHeight
  }
  dark = next
  root.dataset.theme = dark ? 'dark' : 'light'
  listeners.forEach((listener) => listener())
}

function toggleTheme() {
  applyTheme(!dark, true)
  try { localStorage.setItem(key, dark ? 'dark' : 'light') } catch { /* Storage can be unavailable. */ }
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

export function useTheme() {
  const darkTheme = useSyncExternalStore(subscribe, () => dark, () => false)
  return { darkTheme, toggleTheme }
}

export function ThemeButton({ showLabel = false }: { showLabel?: boolean }) {
  const { darkTheme, toggleTheme } = useTheme()
  const label = darkTheme ? 'Use light theme' : 'Use dark theme'
  return <button type="button" className={`inline-flex shrink-0 cursor-pointer items-center rounded-md border border-border bg-surface text-foreground hover:bg-surface-subtle ${showLabel ? 'min-h-10 w-full justify-start gap-3 rounded-xl border-0 px-3 text-left text-sm font-medium' : 'size-9 justify-center'}`} onClick={toggleTheme} aria-label={label} title={label}>
    {darkTheme ? <Sun size={18} /> : <Moon size={18} />}{showLabel ? <span>{darkTheme ? 'Light theme' : 'Dark theme'}</span> : null}
  </button>
}
