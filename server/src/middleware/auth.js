// Checks that run before the routes.
import { COOKIE, cookieOptions, findSession } from '../lib/session.js'

const DEFAULT_ORIGINS = 'http://localhost:3001,http://localhost:3002,http://127.0.0.1:3001,http://127.0.0.1:3002'
const allowed = new Set(
  (process.env.ALLOWED_ORIGINS ?? DEFAULT_ORIGINS)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
)

export function readCookie(req, name) {
  const hit = (req.headers.cookie ?? '')
    .split(';')
    .map((s) => s.trim())
    .find((s) => s.startsWith(`${name}=`))
  if (!hit) return null
  try {
    return decodeURIComponent(hit.slice(name.length + 1))
  } catch {
    return null
  }
}

// Protection against other websites sending requests in the learner's name
// (CSRF): requests that change something must come from our own website and
// carry JSON. The cookie is also SameSite=Lax.
export function originGuard(req, res, next) {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') return next()
  const fetchSite = req.headers['sec-fetch-site']
  if (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'same-site' && fetchSite !== 'none') {
    return res.status(403).json({ error: 'bad_origin' })
  }
  const origin = req.headers.origin
  if (origin && !allowed.has(origin)) return res.status(403).json({ error: 'bad_origin' })
  const hasBody = Number(req.headers['content-length'] ?? 0) > 0 || req.headers['transfer-encoding'] !== undefined
  if (hasBody && !req.is('application/json')) return res.status(415).json({ error: 'json_only' })
  next()
}

// Works out who is logged in (req.user), or null.
export function sessionMiddleware(req, res, next) {
  const token = readCookie(req, COOKIE)
  const found = token ? findSession(token) : null
  req.user = found?.user ?? null
  req.sessionToken = token
  if (found?.renewed) res.cookie(COOKIE, token, cookieOptions())
  next()
}

export const requireUser = (req, res, next) => (req.user ? next() : res.status(401).json({ error: 'unauthenticated' }))
