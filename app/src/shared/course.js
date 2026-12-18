// The course structure (tracks, units, steps) and the XP per step type.
// Plain JavaScript with no imports, so the server can read it too: it uses it
// to check that saved progress only contains real steps and fair gem rewards.
// data/units.js re-exports everything here, so pages keep importing from there.

// XP a learner earns the first time they finish each kind of step.
export const STEP_XP = { lesson: 100, lab: 200, checkpoint: 150, threat: 50, ctf: 50 }
export const REPLAY_XP = 20 // doing a finished lesson again
export const PRACTICE_XP = 10 // a practice session (Practice Hub, duels, crisis, puzzles...)
export const PERFECT_BONUS_XP = 10 // extra for a lesson without mistakes
export const CHALLENGE_BONUS_XP = 100 // extra the first time a lab is done in challenge mode
// Replays and practice can be done again and again. The server counts at most
// this much XP from them per day (server/src/lib/xp.js), so nobody can type
// in a made-up number. A real learner stays far below it.
export const REPEAT_XP_PER_DAY = 1000

// "Threat of the Week" archive, newest first (the first one is this week's).
// skill = the lesson that teaches the defence; vector = how the attacker got in.
export const THREATS = [
  { id: 'moveit', week: '2026-12-07', year: 2023, vector: 'web', skill: 'webapps/injection' },
  { id: 'changehealth', week: '2026-11-30', year: 2024, vector: 'identity', skill: 'accounts/mfa' },
  { id: 'xzutils', week: '2026-11-26', year: 2024, vector: 'supplyChain', skill: 'appsec/sdlc' },
  { id: 'mgm', week: '2026-11-24', year: 2023, vector: 'social', skill: 'scams/calls' },
  { id: 'solarwinds', week: '2026-11-20', year: 2020, vector: 'supplyChain', skill: 'malware/infection' },
  { id: 'stuxnet', week: '2026-11-18', year: 2010, vector: 'usb', skill: 'emerging/ot' },
  { id: 'clickfix', week: '2026-11-23', year: 2025, vector: 'malware', skill: 'malware/infection' },
  { id: 'mfafatigue', week: '2026-11-16', year: 2022, vector: 'identity', skill: 'accounts/mfa' },
  { id: 'quishing', week: '2026-11-09', year: 2024, vector: 'social', skill: 'scams/links' },
  { id: 'smishing', week: '2026-11-02', year: 2024, vector: 'social', skill: 'scams/phishing' },
]
// Points (= XP) for each official Mini-CTF flag (the stories are in data/ctf.js).
export const CTF_POINTS = {
  base64: 50,
  caesar: 50,
  source: 50,
  metadata: 75,
  osint: 75,
  hash: 100,
  jwt: 150,
  urllog: 150,
  xorpkt: 200,
  revcheck: 200,
  onion: 300,
  chain: 300,
}
// CTF Score points by difficulty tier (used for the Team Leaderboard & Community Hub).
export const CTF_TIER_POINTS = { easy: 100, medium: 250, hard: 500, very_hard: 1000 }
export const CTF_OFFICIAL_TIERS = {
  base64: 'easy',
  caesar: 'easy',
  source: 'easy',
  metadata: 'easy',
  osint: 'easy',
  hash: 'easy',
  jwt: 'medium',
  urllog: 'medium',
  xorpkt: 'hard',
  revcheck: 'hard',
  onion: 'very_hard',
  chain: 'very_hard',
}
// Extra labs outside the learning path (data/extras.js lists them for the pages).
export const EXTRA_LAB_IDS = ['cloud', 'code', 'cracker']

// The most XP a finish can give the first time. kind: 'step' for a key like
// "accounts/reuse" or "threat/clickfix", 'extra' for "lab/cloud" or "ctf/base64".
// 0 means "not a real activity".
export function firstTimeXp(kind, id) {
  const parts = String(id).split('/')
  if (parts.length !== 2) return 0
  const [a, b] = parts
  if (kind === 'extra') {
    if (a === 'ctf') return Object.hasOwn(CTF_POINTS, b) ? CTF_POINTS[b] : 0
    if (a === 'lab' && EXTRA_LAB_IDS.includes(b)) return STEP_XP.lab + CHALLENGE_BONUS_XP + PERFECT_BONUS_XP
    return 0
  }
  if (a === 'threat') return THREATS.some((threat) => threat.id === b) ? STEP_XP.threat + PERFECT_BONUS_XP : 0
  const step = TRACKS.find((track) => track.units.some((unit) => unit.id === a))
    ?.units.find((unit) => unit.id === a)
    ?.steps.find((item) => item.id === b)
  if (!step) return 0
  return STEP_XP[step.type] + (step.type === 'lab' ? CHALLENGE_BONUS_XP : 0) + PERFECT_BONUS_XP
}

export const TRACKS = [
  {
    id: 'track0',
    units: [
      {
        id: 'accounts',
        number: 1,
        stage: 'explorer',
        steps: [
          { id: 'reuse', type: 'lesson' },
          { id: 'passphrases', type: 'lesson' },
          { id: 'managers', type: 'lesson' },
          { id: 'mfa', type: 'lesson' },
          { id: 'recovery', type: 'lesson' },
          { id: 'lab', type: 'lab' },
          { id: 'checkpoint', type: 'checkpoint' },
        ],
      },
      {
        id: 'scams',
        number: 2,
        stage: 'explorer',
        steps: [
          { id: 'phishing', type: 'lesson' },
          { id: 'links', type: 'lesson' },
          { id: 'pressure', type: 'lesson' },
          { id: 'calls', type: 'lesson' },
          { id: 'clicked', type: 'lesson' },
          { id: 'lab', type: 'lab' },
          { id: 'checkpoint', type: 'checkpoint' },
        ],
      },
      {
        id: 'devices',
        number: 3,
        stage: 'explorer',
        steps: [
          { id: 'updates', type: 'lesson' },
          { id: 'locks', type: 'lesson' },
          { id: 'wifi', type: 'lesson' },
          { id: 'backups', type: 'lesson' },
          { id: 'apps', type: 'lesson' },
          { id: 'lost', type: 'lesson' },
          { id: 'checkpoint', type: 'checkpoint' },
        ],
      },
      {
        id: 'homenet',
        number: 4,
        stage: 'explorer',
        steps: [
          { id: 'router', type: 'lesson' },
          { id: 'vpn', type: 'lesson' },
          { id: 'smarthome', type: 'lesson' },
          { id: 'sharing', type: 'lesson' },
          { id: 'checkpoint', type: 'checkpoint' },
        ],
      },
      {
        id: 'money',
        number: 5,
        stage: 'explorer',
        steps: [
          { id: 'shopping', type: 'lesson' },
          { id: 'cards', type: 'lesson' },
          { id: 'freeze', type: 'lesson' },
          { id: 'breach', type: 'lesson' },
          { id: 'identity', type: 'lesson' },
          { id: 'checkpoint', type: 'checkpoint' },
        ],
      },
      {
        id: 'family',
        number: 6,
        stage: 'explorer',
        steps: [
          { id: 'privacy', type: 'lesson' },
          { id: 'oversharing', type: 'lesson' },
          { id: 'seniors', type: 'lesson' },
          { id: 'kids', type: 'lesson' },
          { id: 'checkpoint', type: 'checkpoint' },
        ],
      },
    ],
  },
  {
    id: 'track1',
    // Track 1, the professional catalogue. Digital hygiene and phishing are
    // taught in Track 0, so this track starts with the mindset and goes deeper.
    // Units are grouped by domain (DOMAINS below lists the order). A unit opens
    // once Foundations and the earlier units of its own domain are done, so a
    // learner can pick the domain they like after Foundations.
    units: [
      {
        id: 'mindset',
        number: 1,
        domain: 'foundations',
        stage: 'explorer',
        steps: [
          { id: 'assets', type: 'lesson' },
          { id: 'cia', type: 'lesson' },
          { id: 'risk', type: 'lesson' },
          { id: 'attackers', type: 'lesson' },
          { id: 'surface', type: 'lesson' },
          { id: 'depth', type: 'lesson' },
          { id: 'ethics', type: 'lesson' },
          { id: 'checkpoint', type: 'checkpoint' },
        ],
      },
      {
        id: 'internet',
        number: 2,
        domain: 'network',
        stage: 'explorer',
        steps: [
          { id: 'dns', type: 'lesson' },
          { id: 'http', type: 'lesson' },
          { id: 'tls', type: 'lesson' },
          { id: 'urls', type: 'lesson' },
          // kind: 'packets' = the Packet Detective lab
          { id: 'lab', type: 'lab', kind: 'packets' },
          { id: 'checkpoint', type: 'checkpoint' },
        ],
      },
      {
        id: 'network',
        number: 3,
        domain: 'network',
        stage: 'explorer',
        steps: [
          { id: 'internet', type: 'lesson' },
          { id: 'ports', type: 'lesson' },
          { id: 'firewalls', type: 'lesson' },
          { id: 'segmentation', type: 'lesson' },
          { id: 'ids', type: 'lesson' },
          { id: 'wifisec', type: 'lesson' },
          { id: 'attacks', type: 'lesson' },
          // kind: 'firewall' = the interactive firewall rules lab
          { id: 'lab', type: 'lab', kind: 'firewall' },
          { id: 'checkpoint', type: 'checkpoint' },
        ],
      },
      {
        id: 'netdefense',
        number: 4,
        domain: 'network',
        stage: 'practitioner',
        steps: [
          { id: 'nac', type: 'lesson' },
          { id: 'dnssec', type: 'lesson' },
          { id: 'ddos', type: 'lesson' },
          { id: 'deception', type: 'lesson' },
          { id: 'checkpoint', type: 'checkpoint' },
        ],
      },
      {
        id: 'webapps',
        number: 5,
        domain: 'appsec',
        stage: 'practitioner',
        steps: [
          { id: 'web', type: 'lesson' },
          { id: 'databases', type: 'lesson' },
          { id: 'sql', type: 'lesson' },
          { id: 'injection', type: 'lesson' },
          { id: 'defences', type: 'lesson' },
          { id: 'xss', type: 'lesson' },
          { id: 'auth', type: 'lesson' },
          { id: 'access', type: 'lesson' },
          { id: 'headers', type: 'lesson' },
          // kind: 'sql' = the interactive SQL injection lab
          { id: 'lab', type: 'lab', kind: 'sql' },
          { id: 'checkpoint', type: 'checkpoint' },
        ],
      },
      {
        id: 'appsec',
        number: 6,
        domain: 'appsec',
        stage: 'practitioner',
        steps: [
          { id: 'sdlc', type: 'lesson' },
          { id: 'testing', type: 'lesson' },
          { id: 'api', type: 'lesson' },
          { id: 'memory', type: 'lesson' },
          { id: 'checkpoint', type: 'checkpoint' },
        ],
      },
      {
        id: 'iam',
        number: 7,
        domain: 'iam',
        stage: 'practitioner',
        steps: [
          { id: 'aaa', type: 'lesson' },
          { id: 'leastpriv', type: 'lesson' },
          { id: 'sso', type: 'lesson' },
          { id: 'privileged', type: 'lesson' },
          { id: 'jml', type: 'lesson' },
          { id: 'zerotrust', type: 'lesson' },
          // kind: 'roles' = the mini-project: design roles for a small company
          { id: 'lab', type: 'lab', kind: 'roles' },
          { id: 'checkpoint', type: 'checkpoint' },
        ],
      },
      {
        id: 'identity',
        number: 8,
        domain: 'iam',
        stage: 'practitioner',
        steps: [
          { id: 'federation', type: 'lesson' },
          { id: 'directory', type: 'lesson' },
          { id: 'abac', type: 'lesson' },
          { id: 'itdr', type: 'lesson' },
          { id: 'checkpoint', type: 'checkpoint' },
        ],
      },
      {
        id: 'linux',
        number: 9,
        domain: 'infra',
        stage: 'practitioner',
        steps: [
          { id: 'whylinux', type: 'lesson' },
          { id: 'files', type: 'lesson' },
          { id: 'permissions', type: 'lesson' },
          { id: 'processes', type: 'lesson' },
          { id: 'logs', type: 'lesson' },
          { id: 'hardening', type: 'lesson' },
          { id: 'windows', type: 'lesson' },
          // kind: 'terminal' = the simulated Linux terminal lab
          { id: 'lab', type: 'lab', kind: 'terminal' },
          { id: 'checkpoint', type: 'checkpoint' },
        ],
      },
      {
        id: 'cloud',
        number: 10,
        domain: 'infra',
        stage: 'practitioner',
        steps: [
          { id: 'shared', type: 'lesson' },
          { id: 'posture', type: 'lesson' },
          { id: 'iac', type: 'lesson' },
          { id: 'containers', type: 'lesson' },
          { id: 'checkpoint', type: 'checkpoint' },
        ],
      },
      {
        id: 'crypto',
        number: 11,
        domain: 'crypto',
        stage: 'practitioner',
        steps: [
          { id: 'whycrypto', type: 'lesson' },
          { id: 'hashing', type: 'lesson' },
          { id: 'storing', type: 'lesson' },
          { id: 'symmetric', type: 'lesson' },
          { id: 'publickey', type: 'lesson' },
          { id: 'certificates', type: 'lesson' },
          { id: 'mistakes', type: 'lesson' },
          // kind: 'hash' = the hash and certificate checker lab
          { id: 'lab', type: 'lab', kind: 'hash' },
          { id: 'checkpoint', type: 'checkpoint' },
        ],
      },
      {
        id: 'dataprot',
        number: 12,
        domain: 'crypto',
        stage: 'practitioner',
        steps: [
          { id: 'classification', type: 'lesson' },
          { id: 'tokenization', type: 'lesson' },
          { id: 'kms', type: 'lesson' },
          { id: 'postquantum', type: 'lesson' },
          { id: 'checkpoint', type: 'checkpoint' },
        ],
      },
      {
        id: 'grc',
        number: 13,
        domain: 'grc',
        stage: 'practitioner',
        steps: [
          { id: 'riskmgmt', type: 'lesson' },
          { id: 'frameworks', type: 'lesson' },
          { id: 'privacy', type: 'lesson' },
          { id: 'continuity', type: 'lesson' },
          { id: 'audits', type: 'lesson' },
          { id: 'checkpoint', type: 'checkpoint' },
        ],
      },
      {
        id: 'malware',
        number: 14,
        domain: 'threat',
        stage: 'practitioner',
        steps: [
          { id: 'families', type: 'lesson' },
          { id: 'infection', type: 'lesson' },
          { id: 'ransomware', type: 'lesson' },
          { id: 'botnets', type: 'lesson' },
          { id: 'intel', type: 'lesson' },
          { id: 'advisory', type: 'lesson' },
          // kind: 'malware' = static triage of a defanged sample
          { id: 'lab', type: 'lab', kind: 'malware' },
          { id: 'checkpoint', type: 'checkpoint' },
        ],
      },
      {
        id: 'incident',
        number: 15,
        domain: 'threat',
        stage: 'specialist',
        steps: [
          { id: 'what', type: 'lesson' },
          { id: 'lifecycle', type: 'lesson' },
          { id: 'triage', type: 'lesson' },
          { id: 'readlogs', type: 'lesson' },
          { id: 'contain', type: 'lesson' },
          { id: 'communication', type: 'lesson' },
          { id: 'review', type: 'lesson' },
          // kind: 'logs' = the Log Detective lab
          { id: 'lab', type: 'lab', kind: 'logs' },
          { id: 'checkpoint', type: 'checkpoint' },
        ],
      },
      {
        id: 'secops',
        number: 16,
        domain: 'threat',
        stage: 'specialist',
        steps: [
          { id: 'siem', type: 'lesson' },
          { id: 'hunting', type: 'lesson' },
          { id: 'forensics', type: 'lesson' },
          { id: 'vulnmgmt', type: 'lesson' },
          { id: 'teams', type: 'lesson' },
          { id: 'checkpoint', type: 'checkpoint' },
        ],
      },
      {
        id: 'emerging',
        number: 17,
        domain: 'emerging',
        stage: 'specialist',
        steps: [
          { id: 'ai', type: 'lesson' },
          { id: 'iot', type: 'lesson' },
          { id: 'ot', type: 'lesson' },
          { id: 'blockchain', type: 'lesson' },
          { id: 'insider', type: 'lesson' },
          { id: 'checkpoint', type: 'checkpoint' },
        ],
      },
      {
        id: 'capstone',
        number: 18,
        domain: 'capstone',
        stage: 'specialist',
        steps: [
          { id: 'briefing', type: 'lesson' },
          { id: 'investigation', type: 'lesson' },
          { id: 'containment', type: 'lesson' },
          // kind: 'report' = the capstone report, graded with a rubric
          { id: 'lab', type: 'lab', kind: 'report' },
        ],
      },
    ],
  },
]
