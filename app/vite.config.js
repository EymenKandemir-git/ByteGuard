import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// The security headers from public/_headers (the '/*' block), so the local
// preview behaves like the real website.
function securityHeaders() {
  // The lines after "/*", up to the first empty line.
  const lines = readFileSync('public/_headers', 'utf8').split('/*')[1].split('\n')
  const block = lines.slice(1, lines.findIndex((line, i) => i > 0 && line.trim() === ''))
  return Object.fromEntries(
    block
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#'))
      .map((line) => [line.slice(0, line.indexOf(':')), line.slice(line.indexOf(':') + 1).trim()]),
  )
}

// Requests to /api go to the ByteGuard server (../server) on port 3003.
// The browser only ever talks to localhost:3001 (or 3002), so cookies and the
// security rules in public/_headers ("connect-src 'self'") just work.
const api = { '/api': { target: 'http://127.0.0.1:3003', changeOrigin: false } }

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
        // Don't precache unused language packs or rarely-used font subsets on first visit;
        // runtimeCaching below caches whichever language/font the learner actually uses.
        globIgnores: [
          '**/tr-*.js',
          '**/fr-*.js',
          '**/de-*.js',
          '**/es-*.js',
          '**/ru-*.js',
          '**/*-greek-*.woff2',
          '**/*-vietnamese-*.woff2',
          '**/*-cyrillic-ext-*.woff2',
          '**/opendyslexic-*.woff2',
        ],
        // Never answer a server address with the saved app page.
        navigateFallbackDenylist: [/^\/api\//],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/assets/') && /\.(js|woff2)$/.test(url.pathname),
            handler: 'CacheFirst',
            options: { cacheName: 'lazy-assets', expiration: { maxEntries: 80 }, cacheableResponse: { statuses: [200] } },
          },
          {
            // Byte app icons: the address contains the look (?v=...), so a saved copy is always right.
            urlPattern: ({ url }) => url.pathname.startsWith('/api/pwa/icon/'),
            handler: 'CacheFirst',
            options: { cacheName: 'byte-icons', expiration: { maxEntries: 30 }, cacheableResponse: { statuses: [200] } },
          },
          {
            urlPattern: ({ url }) => url.pathname === '/api/pwa/manifest.webmanifest',
            handler: 'NetworkFirst',
            options: { cacheName: 'byte-manifest', networkTimeoutSeconds: 3 },
          },
        ],
      },
    }),
  ],
  // Always open on http://localhost:3001 (3000 is used by another project).
  server: { port: 3001, strictPort: true, proxy: api },
  preview: { port: 3002, strictPort: true, headers: securityHeaders(), proxy: api },
})
