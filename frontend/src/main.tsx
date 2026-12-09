import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createRoot } from 'react-dom/client'
import './design-system/tokens.css'
import './tailwind.css'
import './design-system/typography.css'
import './design-system/foundations.css'
import './index.css'
import App from './App.tsx'
import { AppNotices } from './components/AppNotices.tsx'
import { brandFavicon } from './lib/assets'

const staleChunkReloadKey = 'tap2connect-stale-chunk-reload'
const queryClient = new QueryClient()

function recoverFromStaleChunk() {
  const lastReload = Number(sessionStorage.getItem(staleChunkReloadKey) || 0)
  if (Date.now() - lastReload < 15_000) return
  sessionStorage.setItem(staleChunkReloadKey, String(Date.now()))
  window.location.reload()
}

window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault()
  void recoverFromStaleChunk()
})

window.addEventListener('unhandledrejection', (event) => {
  const message = String(event.reason?.message || event.reason || '')
  if (
    /dynamically imported module|importing a module script failed|error loading dynamically imported module/i.test(
      message,
    )
  ) {
    event.preventDefault()
    void recoverFromStaleChunk()
  }
})

const favicon = document.getElementById('app-favicon') as HTMLLinkElement | null
if (favicon) favicon.href = brandFavicon

if ('serviceWorker' in navigator && window.location.protocol !== 'chrome-extension:') {
  window.addEventListener('load', () => {
    void navigator.serviceWorker
      .register('/sw.js', {
        scope: '/',
        updateViaCache: 'none',
      })
      .then((registration) => registration.update())
  })
}

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('React root element was not found.')
}

createRoot(rootElement).render(
  <QueryClientProvider client={queryClient}>
    <App />
    <AppNotices />
  </QueryClientProvider>,
)
