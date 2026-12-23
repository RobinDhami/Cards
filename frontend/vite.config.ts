import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const djangoStaticBuild = process.env.DJANGO_STATIC_BUILD === 'true'

// https://vite.dev/config/
export default defineConfig({
  // Production hosting can keep the existing root asset layout. The local
  // Django setup opts into its own staticfiles directory through setup.ps1.
  base: djangoStaticBuild ? '/static/react/' : '/',
  plugins: [
    react(),
    tailwindcss(),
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
