import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      // We write our own service worker (src/sw.js) with Workbox pieces,
      // so every caching rule is visible and easy to explain.
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.js',
      // A new version activates by itself after a deploy
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      injectManifest: {
        // Files saved when the app is installed (the "app shell")
        globPatterns: ['**/*.{js,css,html,svg,png,webmanifest}'],
      },
      manifest: {
        name: 'Kazakhstan Applications Hub',
        short_name: 'KZ Hub',
        description: 'Apply to many Kazakhstan universities with one application.',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#F8FAFD',
        theme_color: '#0B57D0',
        icons: [
          { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: '/maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      // The service worker only runs in the built app (npm run build + preview / deploy)
      devOptions: { enabled: false },
    }),
  ],
})
