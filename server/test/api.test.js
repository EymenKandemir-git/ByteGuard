// Automatic checks for the server. Run with: npm test
// Uses a database in memory, so the real data file is never touched.
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'

process.env.NODE_ENV = 'test'
process.env.DB_FILE = ':memory:'
process.env.AUTH_RATE_LIMIT = '1000'

const { app } = await import('../src/index.js')
let server
let base
before(async () => {
  server = app.listen(0, '127.0.0.1')
  await new Promise((resolve) => server.once('listening', resolve))
  base = `http://127.0.0.1:${server.address().port}/api`
})
after(() => server.close())

const ORIGIN = 'http://localhost:3001'
async function call(path, { method = 'GET', body, cookie, origin = ORIGIN, type = 'application/json' } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { ...(body !== undefined && { 'Content-Type': type }), ...(cookie && { Cookie: cookie }), ...(origin && { Origin: origin }) },
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  })
  const text = await res.text()
  let data = null
  try {
    data = JSON.parse(text)
  } catch {
    data = text
  }
  return { status: res.status, data, res }
}
const cookieOf = (res) => res.headers.get('set-cookie')?.split(';')[0]

const ADA = { email: 'ada@example.com', password: 'correct horse 99', displayName: 'Ada' }
let adaCookie

test('sign-up rejects bad input with field codes', async () => {
  const { status, data } = await call('/auth/signup', { method: 'POST', body: { email: 'nope', password: 'short', displayName: 'A' } })
  assert.equal(status, 400)
  assert.deepEqual(data.fields, { email: 'email.invalid', displayName: 'name.length', password: 'password.short' })
})

test('sign-up works and sets an HttpOnly cookie', async () => {
  const { status, data, res } = await call('/auth/signup', { method: 'POST', body: ADA })
  assert.equal(status, 201)
  assert.equal(data.user.displayName, 'Ada')
  const header = res.headers.get('set-cookie')
  assert.match(header, /bg_session=/)
  assert.match(header, /HttpOnly/i)
  assert.match(header, /SameSite=Lax/i)
  adaCookie = cookieOf(res)
})

test('the same e-mail cannot sign up twice (any capitals)', async () => {
  const { status, data } = await call('/auth/signup', { method: 'POST', body: { ...ADA, email: 'ADA@example.com' } })
  assert.equal(status, 409)
  assert.equal(data.fields.email, 'email.taken')
})

test('log-in: wrong password and unknown e-mail give the same answer', async () => {
  const wrong = await call('/auth/login', { method: 'POST', body: { email: ADA.email, password: 'wrong password!' } })
  const unknown = await call('/auth/login', { method: 'POST', body: { email: 'nobody@example.com', password: 'whatever123' } })
  assert.equal(wrong.status, 401)
  assert.deepEqual(wrong.data, unknown.data)
  const ok = await call('/auth/login', { method: 'POST', body: { email: ADA.email, password: ADA.password } })
  assert.equal(ok.status, 200)
})

test('/auth/me needs a session', async () => {
  assert.equal((await call('/auth/me')).status, 401)
  const { status, data } = await call('/auth/me', { cookie: adaCookie })
  assert.equal(status, 200)
  assert.equal(data.user.email, ADA.email)
})

test('progress is saved and read back', async () => {
  assert.equal((await call('/me/state')).status, 401)
  assert.equal((await call('/me/state', { cookie: adaCookie })).data.state, null)
  const state = { xp: 120, gems: 5, streak: 2, bestStreak: 3, lastActiveDay: '2026-12-09', completed: ['accounts/reuse'] }
  const put = await call('/me/state', { method: 'PUT', body: { state }, cookie: adaCookie })
  assert.equal(put.data.version, 1)
  const got = await call('/me/state', { cookie: adaCookie })
  assert.deepEqual(got.data.state, state)
  assert.equal(got.data.version, 1)
})

test('Byte: only owned, known items can be worn', async () => {
  const start = await call('/byte', { cookie: adaCookie })
  assert.deepEqual(start.data, { equipped: { color: 'teal', accessory: 'none' }, owned: ['teal', 'none'] })
  const notOwned = await call('/byte', { method: 'PUT', body: { equipped: { color: 'violet', accessory: 'none' }, owned: [] }, cookie: adaCookie })
  assert.equal(notOwned.status, 400)
  const fake = await call('/byte', { method: 'PUT', body: { equipped: { color: '<script>', accessory: 'none' }, owned: ['<script>'] }, cookie: adaCookie })
  assert.equal(fake.status, 400)
  const ok = await call('/byte', { method: 'PUT', body: { equipped: { color: 'violet', accessory: 'crown' }, owned: ['teal', 'none', 'violet', 'crown'] }, cookie: adaCookie })
  assert.equal(ok.status, 200)
  assert.deepEqual(ok.data.equipped, { color: 'violet', accessory: 'crown' })
})

test('changes from another website or without JSON are refused', async () => {
  const evil = await call('/auth/logout', { method: 'POST', cookie: adaCookie, origin: 'https://evil.example' })
  assert.equal(evil.status, 403)
  const form = await call('/me/state', { method: 'PUT', body: 'state=1', type: 'application/x-www-form-urlencoded', cookie: adaCookie })
  assert.equal(form.status, 415)
})

test('app icons are PNGs and the manifest uses absolute paths', async () => {
  const res = await fetch(`${base}/pwa/icon/512-maskable.png?c=rose&a=headphones`)
  assert.equal(res.status, 200)
  assert.equal(res.headers.get('content-type'), 'image/png')
  const bytes = new Uint8Array(await res.arrayBuffer())
  assert.deepEqual([...bytes.slice(1, 4)], [0x50, 0x4e, 0x47]) // "PNG"
  const view = new DataView(bytes.buffer)
  assert.equal(view.getUint32(16), 512) // width
  assert.equal((await fetch(`${base}/pwa/icon/999.png`)).status, 404)
  const { data } = await call('/pwa/manifest.webmanifest?c=violet&a=crown')
  assert.equal(data.start_url, '/')
  assert.equal(data.scope, '/')
  assert.equal(data.id, '/')
  assert.match(data.icons[0].src, /^\/api\/pwa\/icon\/192\.png\?c=violet&a=crown&v=/)
  const bad = await call('/pwa/manifest.webmanifest?c=%3Cscript%3E')
  assert.match(bad.data.icons[0].src, /c=teal&a=none/)
})

test('log-out ends the session', async () => {
  const out = await call('/auth/logout', { method: 'POST', cookie: adaCookie })
  assert.equal(out.status, 204)
  assert.equal((await call('/auth/me', { cookie: adaCookie })).status, 401)
})
