import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

const djangoStaticBuild = process.env.DJANGO_STATIC_BUILD === 'true'

// https://vite.dev/config/
export default defineConfig({
  // Production hosting can keep the existing root asset layout. The local
  // Django setup opts into its own staticfiles directory through setup.ps1.
  base: djangoStaticBuild ? '/static/react/' : '/',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      strategies: 'generateSW',
      filename: 'sw.js',
      // Django exposes the generated worker at /sw.js so it can control the
      // whole site. Register it explicitly from main.tsx instead of injecting
      // a /static/react/ registration script.
      injectRegister: false,
      manifest: false,
      workbox: {
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
        // The generated worker is published at /sw.js, outside Vite's
        // /static/react/ build directory. Make every precache URL absolute so
        // it resolves to the actual Django staticfiles location.
        modifyURLPrefix: djangoStaticBuild ? { '': '/static/react/' } : {},
        // Django, rather than Workbox, owns HTML navigation and route
        // fallbacks. The worker only handles its explicitly precached assets.
        navigateFallback: null,
        // The worker is served from /sw.js while its build output lives below
        // /static/react/. Inline the runtime so relative importScripts URLs
        // cannot point at the wrong root path.
        inlineWorkboxRuntime: true,
      },
    }),
  ],
  build: {
    outDir: djangoStaticBuild ? '../theme/static/react' : 'dist',
    emptyOutDir: true,
  },
  server: {
    host: '127.0.0.1',
    port: 5174,
    strictPort: true,
    proxy: {
      '/api': 'http://127.0.0.1:8000',
      '/media': 'http://127.0.0.1:8000',
      '/static': 'http://127.0.0.1:8000',
      '/send-message': 'http://127.0.0.1:8000',
    },
  },
})
