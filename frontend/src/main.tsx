import { createRoot } from 'react-dom/client'
import './design-system/tokens.css'
import './design-system/foundations.css'
import './index.css'
import App from './App.tsx'
import { AppNotices } from './components/AppNotices.tsx'
import { brandFavicon } from './lib/assets'

const staleChunkReloadKey = 'tap2connect-stale-chunk-reload'

async function recoverFromStaleChunk() {
  const lastReload = Number(sessionStorage.getItem(staleChunkReloadKey) || 0)
  if (Date.now() - lastReload < 15_000) return
  sessionStorage.setItem(staleChunkReloadKey, String(Date.now()))
  if ('serviceWorker' in navigator) {
    const registrations = await navigator.serviceWorker.getRegistrations()
    await Promise.all(registrations.map((registration) => registration.unregister()))
  }
  if ('caches' in window) {
    const cacheNames = await caches.keys()
    await Promise.all(cacheNames.map((cacheName) => caches.delete(cacheName)))
  }
  window.location.reload()
}

window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault()
  void recoverFromStaleChunk()
})

window.addEventListener('unhandledrejection', (event) => {
  const message = String(event.reason?.message || event.reason || '')
  if (/dynamically imported module|importing a module script failed|error loading dynamically imported module/i.test(message)) {
    event.preventDefault()
    void recoverFromStaleChunk()
  }
})

const favicon = document.getElementById('app-favicon') as HTMLLinkElement | null
if (favicon) favicon.href = brandFavicon

if ('serviceWorker' in navigator && window.location.protocol !== 'chrome-extension:') {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js', { scope: '/' }).then((registration) => registration.update())
  })
}

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('React root element was not found.')
}

createRoot(rootElement).render(<><App /><AppNotices /></>)
