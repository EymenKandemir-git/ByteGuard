// The "web app manifest" with the learner's own Byte as the app icon.
// It matches the fixed one in app/vite.config.js, except for the icons and the
// paths: this file is served from /api/pwa/, so the paths must start with "/"
// (otherwise "." would mean /api/pwa/ and the installed app would open there).
import { byteVersion, sanitizeByte } from '../../../app/src/shared/byte/render.js'

export function iconQuery(input) {
  const b = sanitizeByte(input)
  return `c=${b.color}&a=${b.accessory}&v=${byteVersion(b)}`
}

export function buildManifest(input) {
  const q = iconQuery(input)
  const icon = (size, purpose) => ({
    src: `/api/pwa/icon/${size}${purpose === 'maskable' ? '-maskable' : ''}.png?${q}`,
    sizes: `${size}x${size}`,
    type: 'image/png',
    ...(purpose && { purpose }),
  })
  return {
    id: '/', // the same app, whatever icon it has
    name: 'ByteGuard Academy',
    short_name: 'ByteGuard',
    description: 'Learn cybersecurity in short, fun lessons, with hands-on labs.',
    theme_color: '#14b8a6',
    background_color: '#0f172a',
    display: 'standalone',
    start_url: '/',
    scope: '/',
    icons: [icon(192), icon(512), icon(512, 'maskable')],
  }
}
