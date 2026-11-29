// The Log Detective lab (curriculum Unit 11): about 200 lines of an invented
// server log (auth.log style). Somewhere in the normal noise, an attacker
// guesses Mara's password, gets in, and copies customer data.
// The log is made the same way every time (seeded random numbers).

function seeded(seed) {
  // A small, well-known pseudo-random generator (mulberry32).
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const ATTACKER_IP = '198.51.100.23'
export const BREAK_IN_TIME = '02:16:41'

const pad = (n) => String(n).padStart(2, '0')
const clock = (seconds) => `${pad(Math.floor(seconds / 3600))}:${pad(Math.floor(seconds / 60) % 60)}:${pad(seconds % 60)}`

export function buildLog() {
  const random = seeded(2026)
  const pick = (list) => list[Math.floor(random() * list.length)]
  const events = []
  const add = (seconds, text) => events.push({ seconds, text })

  // Background noise across the night and morning.
  for (let s = 0; s < 9 * 3600; s += 600 + Math.floor(random() * 600)) {
    add(s, 'CRON[' + (1000 + Math.floor(random() * 8000)) + ']: session opened for user root')
  }
  // Normal staff activity in the morning (and a few typos).
  const staff = [
    ['alex', '10.0.0.12'],
    ['sam', '10.0.0.31'],
    ['lea', '10.0.0.44'],
    ['jonas', '81.2.69.10'],
  ]
  for (let i = 0; i < 70; i++) {
    const [user, ip] = pick(staff)
    const s = 7 * 3600 + Math.floor(random() * 2 * 3600)
    const roll = random()
    if (roll < 0.1) add(s, `sshd: Failed password for ${user} from ${ip} port ${40000 + Math.floor(random() * 20000)} ssh2`)
    else if (roll < 0.75) add(s, `sshd: Accepted publickey for ${user} from ${ip} port ${40000 + Math.floor(random() * 20000)} ssh2`)
    else if (roll < 0.9) add(s, `sudo: ${user} : COMMAND=/usr/bin/apt update`)
    else add(s, `sshd: Disconnected from user ${user} ${ip}`)
  }
  // A harmless scanner that gives up quickly.
  add(1 * 3600 + 120, 'sshd: Invalid user admin from 203.0.113.9 port 51022')
  add(1 * 3600 + 124, 'sshd: Invalid user test from 203.0.113.9 port 51040')
  // The attack: about 45 guesses at Mara's password in two minutes.
  let s = 2 * 3600 + 14 * 60
  for (let i = 0; i < 45; i++) {
    add(s, `sshd: Failed password for mara from ${ATTACKER_IP} port ${50000 + i * 7} ssh2`)
    s += 2 + Math.floor(random() * 3)
  }
  add(2 * 3600 + 16 * 60 + 41, `sshd: Accepted password for mara from ${ATTACKER_IP} port 50999 ssh2`)
  add(2 * 3600 + 17 * 60 + 3, 'scp: mara copied /srv/data/customers.csv (48 MB) to ' + ATTACKER_IP)
  add(2 * 3600 + 19 * 60 + 30, `sshd: Disconnected from user mara ${ATTACKER_IP}`)

  return events
    .sort((a, b) => a.seconds - b.seconds)
    .map((event) => `Nov 29 ${clock(event.seconds)} web1 ${event.text}`)
}

// The questions the learner answers. answer = index of the right option.
export const QUESTIONS = [
  { id: 'ip', options: [ATTACKER_IP, '10.0.0.12', '203.0.113.9', '81.2.69.10'], answer: 0 },
  { id: 'account', options: ['mara', 'alex', 'sam', 'root'], answer: 0 },
  { id: 'time', options: [BREAK_IN_TIME, '02:14:00', '08:02:13', '01:02:00'], answer: 0 },
  { id: 'action', options: ['contain', 'deleteLogs', 'wait'], answer: 0 },
]
