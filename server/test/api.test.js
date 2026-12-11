// Automatic checks for the server. Run with: npm test
// Uses a database in memory, so the real data file is never touched.
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'

process.env.NODE_ENV = 'test'
process.env.DB_FILE = ':memory:'
process.env.AUTH_RATE_LIMIT = '1000'
process.env.MAIL_TRANSPORT = 'memory' // e-mails are kept in a list, not sent
process.env.LIVE_COUNTDOWN_MS = '0' // live duels start at once in tests
process.env.LIVE_GRACE_MS = '200' // and a dropped connection counts as leaving after 0.2 s

const { app } = await import('../src/index.js')
const { sentMail } = await import('../src/lib/mail.js')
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
let adaRecovery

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
  adaRecovery = data.recoveryCode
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

test('the first account is the admin; sign-up returns a recovery code', async () => {
  const me = await call('/auth/me', { cookie: adaCookie })
  assert.equal(me.data.user.role, 'admin')
  assert.equal(me.data.user.hasRecovery, true)
  assert.match(adaRecovery, /^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/)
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
  assert.deepEqual(got.data.state, { ...state, owned: ['teal', 'none'], equipped: { color: 'teal', accessory: 'none' } }) // the server adds the checked shop items
  assert.equal(got.data.version, 1)
})

test('Byte: only owned, known items can be worn', async () => {
  const start = await call('/byte', { cookie: adaCookie })
  assert.deepEqual(start.data, { equipped: { color: 'teal', accessory: 'none' }, owned: ['teal', 'none'] })
  const notOwned = await call('/byte', { method: 'PUT', body: { equipped: { color: 'violet', accessory: 'none' } }, cookie: adaCookie })
  assert.equal(notOwned.status, 400)
  const fake = await call('/byte', { method: 'PUT', body: { equipped: { color: '<script>', accessory: 'none' } }, cookie: adaCookie })
  assert.equal(fake.status, 400)
})

test('gems: edited gems are corrected, shop items must be paid', async () => {
  const base = (await call('/me/state', { cookie: adaCookie })).data.state
  // Claim 99,999 gems out of nowhere: only what quests can pay today is kept.
  const cheat = await call('/me/state', { method: 'PUT', body: { state: { ...base, gems: 99999 } }, cookie: adaCookie })
  assert.ok(cheat.data.corrected, 'the save should be corrected')
  assert.ok(cheat.data.corrected.gems <= base.gems + 220, `got ${cheat.data.corrected.gems}`)
  const rich = cheat.data.corrected.gems
  // Buy violet (40) and crown (150) honestly: allowed, price taken off.
  const honest = { ...base, gems: rich - 190, owned: ['teal', 'none', 'violet', 'crown'], equipped: { color: 'violet', accessory: 'crown' } }
  const buy = await call('/me/state', { method: 'PUT', body: { state: honest }, cookie: adaCookie })
  assert.equal(buy.data.corrected, undefined)
  // Take headphones (80) without paying, after today's quest gems are used up: refused.
  const free = { ...honest, owned: [...honest.owned, 'headphones'], equipped: { color: 'violet', accessory: 'headphones' } }
  const sneaky = await call('/me/state', { method: 'PUT', body: { state: free }, cookie: adaCookie })
  assert.ok(sneaky.data.corrected)
  assert.ok(sneaky.data.corrected.gems >= 0)
  const after = await call('/byte', { cookie: adaCookie })
  assert.equal(after.data.equipped.color, 'violet')
  // Wearing an owned item through /byte works.
  const wear = await call('/byte', { method: 'PUT', body: { equipped: { color: 'teal', accessory: 'crown' } }, cookie: adaCookie })
  assert.equal(wear.status, 200)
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

test('admin settings: everyone can read, only admins can change', async () => {
  assert.deepEqual((await call('/admin/config')).data, { config: null, updatedAt: 0 })
  const bob = await call('/auth/signup', { method: 'POST', body: { email: 'bob@example.com', password: 'battery staple 42', displayName: 'Bob' } })
  assert.equal(bob.data.user.role, 'learner')
  const bobCookie = cookieOf(bob.res)
  const denied = await call('/admin/config', { method: 'PUT', body: { config: { rules: { unitChestGems: 999 } } }, cookie: bobCookie })
  assert.equal(denied.status, 403)
  const ok = await call('/admin/config', { method: 'PUT', body: { config: { rules: { maxShields: 3 }, pinHash: 'x' } }, cookie: adaCookie })
  assert.equal(ok.status, 200)
  const read = await call('/admin/config')
  assert.deepEqual(read.data.config, { rules: { maxShields: 3 } }) // the PIN is dropped
})

test('change password: needs the old one, logs out other devices', async () => {
  const second = await call('/auth/login', { method: 'POST', body: { email: ADA.email, password: ADA.password } })
  const otherDevice = cookieOf(second.res)
  const wrong = await call('/auth/password', { method: 'POST', body: { currentPassword: 'nope nope nope', newPassword: 'a brand new pass 7' }, cookie: adaCookie })
  assert.equal(wrong.data.fields.currentPassword, 'password.wrong')
  const ok = await call('/auth/password', { method: 'POST', body: { currentPassword: ADA.password, newPassword: 'a brand new pass 7' }, cookie: adaCookie })
  assert.equal(ok.status, 200)
  assert.equal((await call('/auth/me', { cookie: otherDevice })).status, 401)
  assert.equal((await call('/auth/me', { cookie: adaCookie })).status, 200)
  ADA.password = 'a brand new pass 7'
})

test('forgot password: the recovery code resets it once', async () => {
  const bad = await call('/auth/recover', { method: 'POST', body: { email: ADA.email, recoveryCode: 'AAAA-BBBB-CCCC-DDDD', newPassword: 'reset pass number 1' } })
  assert.equal(bad.status, 401)
  const good = await call('/auth/recover', {
    method: 'POST',
    body: { email: ADA.email, recoveryCode: adaRecovery.toLowerCase().replaceAll('-', ' '), newPassword: 'reset pass number 1' },
  })
  assert.equal(good.status, 200)
  assert.notEqual(good.data.recoveryCode, adaRecovery)
  assert.equal((await call('/auth/me', { cookie: adaCookie })).status, 401) // old sessions ended
  const again = await call('/auth/recover', { method: 'POST', body: { email: ADA.email, recoveryCode: adaRecovery, newPassword: 'reset pass number 2' } })
  assert.equal(again.status, 401) // a used code no longer works
  const login = await call('/auth/login', { method: 'POST', body: { email: ADA.email, password: 'reset pass number 1' } })
  assert.equal(login.status, 200)
  adaCookie = cookieOf(login.res)
  const code = await call('/auth/recovery-code', { method: 'POST', body: { password: 'reset pass number 1' }, cookie: adaCookie })
  assert.match(code.data.recoveryCode, /^[A-Z2-9-]{19}$/)
})

test('log-out ends the session', async () => {
  const out = await call('/auth/logout', { method: 'POST', cookie: adaCookie })
  assert.equal(out.status, 204)
  assert.equal((await call('/auth/me', { cookie: adaCookie })).status, 401)
})

test('forgot password by e-mail: a link that works once', async () => {
  const user = { email: 'linda@example.com', password: 'first mail pass 1', displayName: 'Mailer' }
  assert.equal((await call('/auth/signup', { method: 'POST', body: user })).status, 201)
  assert.equal((await call('/auth/options')).data.emailReset, true)

  // An unknown address gets the same answer, and no e-mail is sent
  const before = sentMail.length
  const unknown = await call('/auth/forgot', { method: 'POST', body: { email: 'nobody@example.com' } })
  assert.equal(unknown.status, 200)
  assert.equal(sentMail.length, before)

  const asked = await call('/auth/forgot', { method: 'POST', body: { email: user.email, language: 'tr' } })
  assert.equal(asked.status, 200)
  const mail = sentMail.at(-1)
  assert.equal(mail.to, user.email)
  assert.match(mail.subject, /şifreni/)
  const token = mail.text.match(/#\/reset\?token=([\w-]+)/)[1]

  const bad = await call('/auth/reset-link', { method: 'POST', body: { token: 'wrong', newPassword: 'second mail pass 2' } })
  assert.equal(bad.status, 400)
  assert.equal(bad.data.error, 'invalid_link')
  const ok = await call('/auth/reset-link', { method: 'POST', body: { token, newPassword: 'second mail pass 2' } })
  assert.equal(ok.status, 200)
  assert.equal(ok.data.user.email, user.email)
  assert.ok(cookieOf(ok.res))
  const again = await call('/auth/reset-link', { method: 'POST', body: { token, newPassword: 'third mail pass 3' } })
  assert.equal(again.data.error, 'invalid_link')
  assert.equal((await call('/auth/login', { method: 'POST', body: { email: user.email, password: 'second mail pass 2' } })).status, 200)
  assert.equal((await call('/auth/login', { method: 'POST', body: { email: user.email, password: user.password } })).status, 401)
})

// ---------- Duels, crisis, teams ----------
const { duelDeck, botRun } = await import('../../app/src/shared/duel.js')
const { MESSAGES } = await import('../../app/src/data/phishOrLegit.js')
const { crisisFor } = await import('../../app/src/shared/crisis.js')

async function newLearner(name) {
  const { res } = await call('/auth/signup', { method: 'POST', body: { email: `${name}@example.org`, password: "strong quiet river 42", displayName: name } })
  return cookieOf(res)
}

test('ghost duels: the server re-scores runs and shares them by link', async () => {
  const one = await newLearner('duelone')
  const two = await newLearner('dueltwo')
  const seed = 12345
  const perfect = duelDeck(seed).map((i, n) => ({ phish: MESSAGES[i].phish, ms: 2000 * (n + 1) }))
  const saved = await call('/arena/duels/runs', { method: 'POST', cookie: one, body: { seed, choices: perfect } })
  assert.equal(saved.status, 201)
  assert.equal(saved.data.score, 8)

  // Answering faster than a person can read is refused
  const robot = perfect.map((c, n) => ({ ...c, ms: 10 * (n + 1) }))
  assert.equal((await call('/arena/duels/runs', { method: 'POST', cookie: one, body: { seed, choices: robot } })).status, 400)

  // The other learner gets it as a nameless ghost; the link shows the name
  const ghost = await call('/arena/duels/ghost', { cookie: two })
  assert.equal(ghost.data.ghost.seed, seed)
  assert.equal(ghost.data.ghost.name, null)
  const link = await call(`/arena/duels/runs/${saved.data.id}`, { cookie: two })
  assert.equal(link.data.run.name, 'duelone')
  assert.equal(link.data.run.mine, false)
  assert.equal(botRun(seed).score, 6)
})

test('daily crisis: scored on the server, only the first try counts', async () => {
  const a = await newLearner('crisisa')
  const b = await newLearner('crisisb')
  const now = new Date()
  const day = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  const crisis = crisisFor(day)
  const best = crisis.stages.map((s) => s.options.findIndex((o) => o.points === 3))
  const worst = crisis.stages.map((s) => s.options.findIndex((o) => o.points === 0))
  const ra = await call('/arena/crisis/results', { method: 'POST', cookie: a, body: { day, choices: best } })
  assert.equal(ra.data.myScore, 100)
  const again = await call('/arena/crisis/results', { method: 'POST', cookie: a, body: { day, choices: worst } })
  assert.equal(again.data.myScore, 100) // the second try is ignored
  const rb = await call('/arena/crisis/results', { method: 'POST', cookie: b, body: { day, choices: worst } })
  assert.equal(rb.data.myScore, 0)
  assert.equal(rb.data.players, 2)
  assert.equal(rb.data.average, 50)
  assert.equal((await call('/arena/crisis/stats', { cookie: a })).status, 400)
  assert.equal((await call(`/arena/crisis/stats?day=${day}`, { cookie: a })).data.beat, 100)
  assert.equal((await call('/arena/crisis/results', { method: 'POST', cookie: a, body: { day: '2020-01-01', choices: best } })).status, 400)
})

test('red vs blue: learners are spread over both teams and XP counts', async () => {
  const cookies = [await newLearner('teamone'), await newLearner('teamtwo')]
  const answers = []
  for (const cookie of cookies) answers.push((await call('/arena/teams', { cookie })).data)
  assert.notEqual(answers[0].team, answers[1].team)
  // XP earned today (saved in the progress history) counts for the learner's team
  const now = new Date()
  const day = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  await call('/me/state', { method: 'PUT', cookie: cookies[0], body: { state: { xp: 40, history: { [day]: 40 } } } })
  const after = (await call('/arena/teams', { cookie: cookies[0] })).data
  assert.equal(after.myXp, 40)
  assert.ok(after[after.team].xp >= 40)
  assert.equal(after.team, answers[0].team) // the team stays the same all week
})

test('weekly league: a real table, private names, capped XP, moving up', async () => {
  const { db } = await import('../src/db.js')
  const now = new Date()
  const key = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  const today = key(now)
  const [ada, bo] = [await newLearner('leagueada'), await newLearner('leaguebo')]
  // Ada shows her name; Bo keeps his private. Bo's first save brings 5 days of
  // history (so the XP check allows 5000), all of it today: the league counts 2000.
  await call('/me/state', { method: 'PUT', cookie: ada, body: { state: { xp: 120, leagueName: true, history: { [today]: 120 } } } })
  const old = { '2026-01-01': 0, '2026-01-02': 0, '2026-01-03': 0, '2026-01-04': 0 }
  await call('/me/state', { method: 'PUT', cookie: bo, body: { state: { xp: 5000, history: { ...old, [today]: 5000 } } } })
  await call('/arena/league', { cookie: bo }) // a learner joins the week's league by opening it
  const seen = (await call('/arena/league', { cookie: ada })).data
  const fromBo = (await call('/arena/league', { cookie: bo })).data
  assert.equal(seen.tier, 0)
  const boRow = seen.rows.find((row) => !row.me && row.xp === 2000)
  assert.ok(boRow, 'XP is capped at 2000 a day')
  assert.equal(boRow.name, null, 'a private learner has no name in the table')
  assert.equal(fromBo.rows.find((row) => row.xp === 120)?.name, 'leagueada', 'a learner who chose to show the name has it')
  assert.equal(fromBo.rows.find((row) => row.me)?.name, 'leaguebo', 'you always see your own name')
  assert.deepEqual(seen.rows.map((row) => row.rank), seen.rows.map((_, i) => i + 1))

  // Last week: a learner who finished in the top 5 of a group with XP moves up one tier.
  const carl = await newLearner('leaguecarl')
  const me = (await call('/auth/me', { cookie: carl })).data
  const userId = me.user?.id ?? me.id
  const monday = new Date(now)
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7) - 7)
  db.prepare('INSERT INTO league_members (user_id, week, tier, grp) VALUES (?, ?, 0, 99)').run(userId, key(monday))
  await call('/me/state', { method: 'PUT', cookie: carl, body: { state: { xp: 50, history: { [key(monday)]: 50 } } } })
  const moved = (await call('/arena/league', { cookie: carl })).data
  assert.equal(moved.tier, 1)
  assert.equal(moved.lastWeek, 'up')
})

test('XP: only real finishes count, replays and practice are capped, history follows', async () => {
  const me = await newLearner('xpchecker')
  const look = { gems: 0, owned: ['teal', 'none'], equipped: { color: 'teal', accessory: 'none' } }
  const save = async (state) => (await call('/me/state', { method: 'PUT', cookie: me, body: { state: { ...look, ...state } } })).data
  const day = '2026-12-10'
  assert.equal((await save({ xp: 0, completed: [], history: {} })).corrected, undefined)
  // A real first lesson (100 XP + 10 for no mistakes): accepted as it is.
  const lesson = { xp: 110, completed: ['accounts/reuse'], history: { [day]: 110 }, day: { xp: 110 }, week: { xp: 110 } }
  assert.equal((await save(lesson)).corrected, undefined)
  // A made-up lesson id gives nothing; a typed-in number is cut down to what
  // replays and practice may give in one day (1000).
  const fake = await save({ ...lesson, xp: 99999, completed: ['accounts/reuse', 'accounts/not-a-lesson'], history: { [day]: 99999 }, day: { xp: 99999 }, week: { xp: 99999 } })
  assert.equal(fake.corrected.xp, 1110)
  assert.equal(fake.corrected.history[day], 1110, 'the history may only rise as much as the XP')
  assert.equal(fake.corrected.day.xp, 1110)
  // Today's replay allowance is used up now.
  assert.equal((await save({ ...lesson, xp: 1500, history: { [day]: 1500 } })).corrected.xp, 1110)
  // Taking a lesson out of the list and putting it back does not pay first-time XP again.
  await save({ ...lesson, xp: 1110, completed: [], history: { [day]: 1110 } })
  assert.equal((await save({ ...lesson, xp: 1220, history: { [day]: 1220 } })).corrected.xp, 1110)
  // XP moved into an old week (to win last week's league) is taken away again.
  const moved = await save({ ...lesson, xp: 1110, history: { [day]: 1110, '2026-11-02': 800 } })
  assert.equal(moved.corrected.history['2026-11-02'], 0)
  // Real new finishes still count: an extra lab and a CTF flag.
  const extras = await save({ ...lesson, xp: 1110 + 310 + 100, extras: ['lab/cloud', 'ctf/hash'], history: { [day]: 1520 } })
  assert.equal(extras.corrected, undefined)
  // Starting over (Settings > Reset) lets the lessons be earned again.
  await save({ xp: 0, completed: [], extras: [], history: {} })
  assert.equal((await save({ ...lesson, history: { [day]: 110 } })).corrected, undefined)
  // Starting over and importing a backup with 3 days of replays brings them back.
  await save({ xp: 0, completed: [], extras: [], history: {} })
  const backup = { ...lesson, xp: 110 + 2500, history: { '2026-12-01': 900, '2026-12-02': 900, [day]: 810 } }
  assert.equal((await save(backup)).corrected, undefined)
})

test('two devices: an out-of-date save is refused with the newer copy', async () => {
  const me = await newLearner('twodevices')
  const look = { gems: 0, owned: ['teal', 'none'], equipped: { color: 'teal', accessory: 'none' } }
  const first = await call('/me/state', { method: 'PUT', cookie: me, body: { baseVersion: 0, state: { ...look, xp: 0 } } })
  assert.equal(first.data.version, 1)
  // The phone saves a lesson (version 1 -> 2).
  const phone = { ...look, xp: 110, completed: ['accounts/reuse'], history: { '2026-12-10': 110 } }
  assert.equal((await call('/me/state', { method: 'PUT', cookie: me, body: { baseVersion: 1, state: phone } })).data.version, 2)
  // The laptop still has version 1: its save is refused, and it gets the phone's copy.
  const stale = await call('/me/state', { method: 'PUT', cookie: me, body: { baseVersion: 1, state: { ...look, xp: 0 } } })
  assert.equal(stale.status, 409)
  assert.equal(stale.data.version, 2)
  assert.equal(stale.data.state.xp, 110)
  assert.equal((await call('/me/state', { cookie: me })).data.state.xp, 110, 'the phone\'s lesson is not overwritten')
})

test('combining two copies keeps what both devices did', async () => {
  const { mergeProgress } = await import('../../app/src/sync/merge.js')
  const base = { xp: 100, gems: 10, completed: ['a/1'], history: { d1: 100 }, mistakes: ['q1', 'q2'], dailyGoal: 50, lastActiveDay: 'd1', streak: 1, bestStreak: 1, day: { date: 'd1', xp: 100, claimed: [] }, skills: { a: { answered: 4, correct: 3 } } }
  const local = { ...base, xp: 210, gems: 40, completed: ['a/1', 'a/2'], history: { d1: 100, d2: 110 }, mistakes: ['q2'], dailyGoal: 100, lastActiveDay: 'd2', streak: 2, bestStreak: 2, day: { date: 'd2', xp: 110, claimed: ['earnXp'] }, skills: { a: { answered: 8, correct: 6 } } }
  const server = { ...base, xp: 150, gems: 10, completed: ['a/1', 'b/1'], history: { d1: 150 }, mistakes: ['q1', 'q2', 'q3'], skills: { a: { answered: 5, correct: 5 } } }
  const out = mergeProgress(base, local, server)
  assert.equal(out.xp, 260, 'the server\'s 150 plus the 110 earned here')
  assert.equal(out.gems, 40)
  assert.deepEqual(out.completed.sort(), ['a/1', 'a/2', 'b/1'])
  assert.deepEqual(out.history, { d1: 150, d2: 110 })
  assert.deepEqual(out.mistakes.sort(), ['q2', 'q3'], 'q1 was fixed here, q3 is new there')
  assert.equal(out.dailyGoal, 100, 'a setting changed here wins')
  assert.equal(out.streak, 2)
  assert.deepEqual(out.skills.a, { answered: 9, correct: 8 })
  assert.equal(out.day.date, 'd2')
})

test('admin statistics: totals over every account, only for admins', async () => {
  const learner = await newLearner('statslearner')
  await call('/me/state', { method: 'PUT', cookie: learner, body: { state: { xp: 10, skills: { accounts: { answered: 4, correct: 3 } }, cards: { 'q-hard': { ease: 1.3 } } } } })
  assert.equal((await call('/admin/stats', { cookie: learner })).status, 403)
  const { db } = await import('../src/db.js')
  const boss = await newLearner('statsboss')
  db.prepare("UPDATE users SET role = 'admin' WHERE display_name = 'statsboss'").run()
  const stats = await call('/admin/stats', { cookie: boss })
  assert.equal(stats.status, 200)
  assert.ok(stats.data.accounts >= 2)
  assert.ok(stats.data.skills.accounts.answered >= 4)
  assert.equal(stats.data.hardest.find((q) => q.id === 'q-hard')?.learners, 1)
  assert.ok(!JSON.stringify(stats.data).includes('statslearner'), 'no names in the statistics')
})

// ---------- Live 1v1 duels ----------
// Opens the live event stream like the website does, and remembers the newest state.
async function openStream(cookie) {
  const controller = new AbortController()
  const res = await fetch(`${base}/live/events`, { headers: { Cookie: cookie }, signal: controller.signal })
  assert.match(res.headers.get('content-type'), /^text\/event-stream/)
  const stream = { latest: null, close: () => controller.abort() }
  ;(async () => {
    const decoder = new TextDecoder()
    let buffer = ''
    try {
      for await (const chunk of res.body) {
        buffer += decoder.decode(chunk, { stream: true })
        let end
        while ((end = buffer.indexOf('\n\n')) >= 0) {
          const block = buffer.slice(0, end)
          buffer = buffer.slice(end + 2)
          if (block.startsWith('data: ')) stream.latest = JSON.parse(block.slice(6))
        }
      }
    } catch {
      // closed by the test
    }
  })()
  stream.waitFor = async (check, ms = 2000) => {
    for (let t = 0; t < ms; t += 20) {
      if (stream.latest && check(stream.latest)) return stream.latest
      await new Promise((r) => setTimeout(r, 20))
    }
    assert.fail(`stream never reached the expected state: ${JSON.stringify(stream.latest)}`)
  }
  return stream
}
const pause = (ms) => new Promise((r) => setTimeout(r, ms))

test('live duels: two learners are matched, the server times the answers, and the result is pushed', async () => {
  const one = await newLearner('liveone')
  const two = await newLearner('livetwo')
  const s1 = await openStream(one)
  const s2 = await openStream(two)
  await s1.waitFor((s) => s.status === 'idle')

  const q1 = await call('/live/queue', { method: 'POST', cookie: one, body: {} })
  assert.equal(q1.data.status, 'queue')
  const q2 = await call('/live/queue', { method: 'POST', cookie: two, body: {} })
  assert.equal(q2.data.status, 'match')
  const m1 = (await s1.waitFor((s) => s.status === 'match')).match
  assert.equal(m1.seed, q2.data.match.seed) // both race the same messages
  assert.equal(m1.opponent, null) // random opponents stay nameless
  assert.equal((await call('/live/queue', { method: 'POST', cookie: one, body: {} })).status, 409) // busy

  const deck = duelDeck(m1.seed)
  // Answering too soon after the start is refused (nobody reads that fast).
  assert.equal((await call('/live/answer', { method: 'POST', cookie: one, body: { index: 0, phish: true } })).status, 429)
  for (let i = 0; i < 8; i++) {
    await pause(320)
    const right = MESSAGES[deck[i]].phish
    const a = await call('/live/answer', { method: 'POST', cookie: one, body: { index: i, phish: right } })
    assert.equal(a.status, 200)
    if (i < 4) await call('/live/answer', { method: 'POST', cookie: two, body: { index: i, phish: !right } })
  }
  assert.equal((await call('/live/answer', { method: 'POST', cookie: one, body: { index: 3, phish: true } })).status, 409) // out of order
  const half = await s2.waitFor((s) => s.match?.theirs === 8)
  assert.equal(half.match.myChoices.length, 4)
  for (let i = 4; i < 8; i++) {
    await pause(320)
    await call('/live/answer', { method: 'POST', cookie: two, body: { index: i, phish: !MESSAGES[deck[i]].phish } })
  }
  const end1 = await s1.waitFor((s) => s.match?.done)
  const end2 = await s2.waitFor((s) => s.match?.done)
  assert.equal(end1.match.result.outcome, 1)
  assert.equal(end1.match.result.me.score, 8)
  assert.equal(end2.match.result.outcome, -1)
  assert.equal(end2.match.result.reason, 'finished')
  // Both finished runs became ghosts.
  const ghost = await call('/arena/duels/ghost', { cookie: one })
  assert.ok(ghost.data.ghost)
  s1.close()
  s2.close()
})

test('live duels: friend rooms show the name, and leaving the page gives the win to the other player', async () => {
  const host = await newLearner('livehost')
  const guest = await newLearner('liveguest')
  const sh = await openStream(host)
  const sg = await openStream(guest)
  await sh.waitFor((s) => s.status === 'idle')
  const room = await call('/live/rooms', { method: 'POST', cookie: host, body: {} })
  assert.equal(room.status, 201)
  assert.match(room.data.code, /^[A-Z2-9]{6}$/)
  assert.equal((await call(`/live/rooms/${room.data.code}/join`, { method: 'POST', cookie: host, body: {} })).status, 400) // own room
  assert.equal((await call('/live/rooms/NOPE99/join', { method: 'POST', cookie: guest, body: {} })).status, 404)
  const joined = await call(`/live/rooms/${room.data.code.toLowerCase()}/join`, { method: 'POST', cookie: guest, body: {} })
  assert.equal(joined.data.status, 'match')
  assert.equal(joined.data.match.opponent, 'livehost') // a friend sees the name
  assert.equal((await sh.waitFor((s) => s.status === 'match')).match.opponent, 'liveguest')

  // The guest closes the page: after the grace time the host wins.
  sg.close()
  const end = await sh.waitFor((s) => s.match?.done, 3000)
  assert.equal(end.match.result.outcome, 1)
  assert.equal(end.match.result.reason, 'forfeit')
  // A room is closed when its owner leaves.
  const again = await call('/live/rooms', { method: 'POST', cookie: host, body: {} })
  await call('/live/leave', { method: 'POST', cookie: host, body: {} })
  assert.equal((await call(`/live/rooms/${again.data.code}/join`, { method: 'POST', cookie: guest, body: {} })).status, 404)
  sh.close()
})
