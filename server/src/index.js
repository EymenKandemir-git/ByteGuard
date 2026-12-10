// The ByteGuard server: accounts, saved progress and the Byte app icons.
// It only listens on this computer (127.0.0.1). The website reaches it through
// the Vite dev/preview server at /api (same address, so no extra browser rules).
import express from 'express'
import { migrate } from './db.js'
import { pruneSessions } from './lib/session.js'
import { originGuard, sessionMiddleware } from './middleware/auth.js'
import admin from './routes/admin.js'
import arena from './routes/arena.js'
import auth from './routes/auth.js'
import live from './routes/live.js'
import me from './routes/me.js'
import pwa from './routes/pwa.js'

migrate()
pruneSessions()

export const app = express()
app.disable('x-powered-by')
app.use(express.json({ limit: '2mb' }))
app.get('/api/health', (_req, res) => res.json({ ok: true }))
app.use('/api', originGuard, sessionMiddleware)
app.use('/api/auth', auth)
// /api/pwa and /api/admin come before "me", because "me" requires a logged-in user for everything it handles.
app.use('/api/pwa', pwa)
app.use('/api/admin', admin)
app.use('/api/arena', arena)
app.use('/api/live', live)
app.use('/api', me)
app.use('/api', (_req, res) => res.status(404).json({ error: 'not_found' }))
app.use((err, _req, res, _next) => {
  if (err.status && err.status < 500) return res.status(err.status).json({ error: err.status === 413 ? 'too_large' : 'bad_request' })
  console.error(err)
  res.status(500).json({ error: 'server_error' })
})

if (process.env.NODE_ENV !== 'test') {
  const port = Number(process.env.PORT ?? 3003)
  app.listen(port, '127.0.0.1', () => console.log(`ByteGuard server running on http://127.0.0.1:${port} (open the website on http://localhost:3001)`))
}
