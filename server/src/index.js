// The ByteGuard server: accounts, saved progress and the Byte app icons.
// It only listens on this computer (127.0.0.1). The website reaches it through
// the Vite dev/preview server at /api (same address, so no extra browser rules).
import express from 'express'
import { db, migrate } from './db.js'
import { pruneSessions } from './lib/session.js'
import { originGuard, sessionMiddleware } from './middleware/auth.js'
import admin from './routes/admin.js'
import arena from './routes/arena.js'
import auth from './routes/auth.js'
import ctf from './routes/ctf.js'
import live from './routes/live.js'
import me from './routes/me.js'
import pwa from './routes/pwa.js'

migrate()
pruneSessions()

// Periodically prune expired sessions and password reset tokens on long-running servers.
const pruneTimer = setInterval(() => {
  pruneSessions()
  db.prepare('DELETE FROM password_resets WHERE expires_at < ?').run(Date.now())
}, 60 * 60_000)
pruneTimer.unref()

export const app = express()
app.disable('x-powered-by')
app.use(express.json({ limit: '2mb' }))
app.use('/api', (_req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'same-origin',
    'Cross-Origin-Resource-Policy': 'same-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  })
  next()
})
const noStore = (_req, res, next) => {
  res.set('Cache-Control', 'no-store')
  next()
}
app.get('/api/health', (_req, res) => res.json({ ok: true }))
// Public PWA icons & manifest come BEFORE sessionMiddleware so sliding session
// renewal can never attach a Set-Cookie header to a publicly cached icon.
app.use('/api/pwa', pwa)
app.use('/api', originGuard, sessionMiddleware)
app.use('/api/auth', noStore, auth)
app.use('/api/admin', admin)
app.use('/api/arena', noStore, arena)
app.use('/api/ctf', noStore, ctf)
app.use('/api/live', noStore, live)
app.use('/api', noStore, me)
app.use('/api', (_req, res) => res.status(404).json({ error: 'not_found' }))
app.use((err, _req, res, _next) => {
  if (err.status && err.status < 500) return res.status(err.status).json({ error: err.status === 413 ? 'too_large' : 'bad_request' })
  console.error(err)
  res.status(500).json({ error: 'server_error' })
})

if (process.env.NODE_ENV !== 'test') {
  const port = Number(process.env.PORT ?? 3003)
  const server = app.listen(port, '127.0.0.1', () => console.log(`ByteGuard server running on http://127.0.0.1:${port} (open the website on http://localhost:3001)`))
  const shutdown = () => {
    clearInterval(pruneTimer)
    server.close(() => {
      try {
        db.close()
      } catch {
        // already closed
      }
      process.exit(0)
    })
  }
  process.on('SIGINT', shutdown)
  process.on('SIGTERM', shutdown)
}
