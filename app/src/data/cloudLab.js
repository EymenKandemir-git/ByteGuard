// The Cloud misconfiguration lab (blueprint #28): a pretend cloud console for
// the invented company "NovaCart". The learner finds and fixes five classic
// mistakes without breaking the things that must keep working.

export function newCloud() {
  return {
    buckets: [
      { id: 'website-assets', public: true, files: 'logo.png, styles.css, banner.jpg', mustStayPublic: true },
      { id: 'customer-exports', public: true, files: 'customers-2026-11.csv (12,480 rows)' },
      { id: 'team-backups', public: false, files: 'db-backup-nightly.sql.gz' },
    ],
    users: [
      { id: 'alex', job: 'admin', role: 'admin' }, // the cloud administrator
      { id: 'jo-intern', job: 'intern', role: 'admin' }, // only reads dashboards
      { id: 'ci-robot', job: 'robot', role: 'deploy' }, // uploads the website
    ],
    keys: [
      { id: 'AKIA…7Q2X', owner: 'alex', age: 412, lastUsed: 'unknown', active: true, leaked: true },
      { id: 'AKIA…91LM', owner: 'ci-robot', age: 30, lastUsed: 'build', active: true },
    ],
    rootMfa: false,
    auditLog: false,
  }
}

export const ROLES = ['admin', 'deploy', 'readonly']

// What each user really needs (least privilege).
const NEEDED_ROLE = { alex: 'admin', 'jo-intern': 'readonly', 'ci-robot': 'deploy' }

export const OBJECTIVES = [
  { id: 'bucket', done: (c) => !c.buckets.find((b) => b.id === 'customer-exports').public },
  { id: 'intern', done: (c) => c.users.find((u) => u.id === 'jo-intern').role === 'readonly' },
  { id: 'key', done: (c) => !c.keys.find((k) => k.leaked).active },
  { id: 'mfa', done: (c) => c.rootMfa },
  { id: 'logging', done: (c) => c.auditLog },
]

// Things that would break the company. Returns a list of problem ids.
export function breakages(c) {
  const problems = []
  if (!c.buckets.find((b) => b.id === 'website-assets').public) problems.push('website')
  for (const user of c.users) if (user.role !== NEEDED_ROLE[user.id] && user.id !== 'jo-intern') problems.push(`role-${user.id}`)
  if (c.users.find((u) => u.id === 'jo-intern').role === 'deploy') problems.push('role-jo-intern')
  if (!c.keys.find((k) => k.owner === 'ci-robot').active) problems.push('deploys')
  return problems
}
