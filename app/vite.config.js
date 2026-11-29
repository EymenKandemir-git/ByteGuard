import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Vite builds and serves the app.
// - react(): lets Vite understand React (.jsx) files
// - tailwindcss(): turns Tailwind class names (like "bg-brand") into real CSS
// - VitePWA(): makes the app installable and able to work offline
//   (it creates the "web app manifest" and a "service worker", see below)
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // When a new version is published, the app updates itself on the next visit.
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'favicon.ico', 'apple-touch-icon-180x180.png'],
      // The manifest tells phones and computers how to install the app:
      // its name, icon, colours, and that it opens in its own window.
      manifest: {
        name: 'ByteGuard Academy',
        short_name: 'ByteGuard',
        description: 'Learn cybersecurity in short, fun lessons, with hands-on labs.',
        theme_color: '#14b8a6',
        background_color: '#0f172a',
        display: 'standalone',
        start_url: '.',
        scope: '.',
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      // The service worker saves the app's files on the device, so it opens
      // without internet. Only .woff2 fonts are saved (every modern browser
      // uses them), which keeps the download small.
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
      },
    }),
  ],
  // Always open on http://localhost:3001 (3000 is used by another project).
  server: { port: 3001, strictPort: true },
  preview: { port: 3002, strictPort: true },
})
