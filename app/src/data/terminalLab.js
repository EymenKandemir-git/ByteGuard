// The "Fix the permissions" lab: a pretend Linux computer with a few folders
// and files. Nothing here runs real commands; it is all simulated in the page.
//
// Supported commands: help, pwd, ls [-l] [path], cd <path>, cat <file>,
// chmod <mode> <file>, whoami, clear.

const START = '/home/learner'

// Permissions are written as octal numbers (like chmod): 0o644 = rw-r--r--.
function initialFiles() {
  return {
    '/': { type: 'dir' },
    '/home': { type: 'dir' },
    '/home/learner': { type: 'dir' },
    '/home/learner/notes.txt': { type: 'file', mode: 0o644, owner: 'learner', group: 'learner', text: 'Task from Alex: the shared folder is /srv/shared. Please check its permissions!' },
    '/srv': { type: 'dir' },
    '/srv/shared': { type: 'dir' },
    '/srv/shared/team-plan.txt': { type: 'file', mode: 0o664, owner: 'alex', group: 'staff', text: 'Q1 plan: launch the new website, run a phishing awareness week.' },
    '/srv/shared/salaries.csv': { type: 'file', mode: 0o666, owner: 'alex', group: 'hr', text: 'name,salary\n(example data for the lab)\nAlex,****\nMara,****' },
    '/srv/shared/backup.sh': { type: 'file', mode: 0o777, owner: 'alex', group: 'staff', text: '#!/bin/sh\n# Copies the shared folder to the backup server every night\nrsync -a /srv/shared backup:/nightly' },
    '/var': { type: 'dir' },
    '/var/log': { type: 'dir' },
    '/var/log/auth.log': { type: 'file', mode: 0o640, owner: 'root', group: 'adm', text: 'Nov 29 08:02:13 web1 sshd: Accepted publickey for alex from 10.0.0.12' },
  }
}

export function newMachine() {
  // verified: the learner listed the files after both fixes were in place
  return { cwd: START, files: initialFiles(), ran: [], verified: false }
}

// "rwx" text for one octal digit.
const triple = (n) => `${n & 4 ? 'r' : '-'}${n & 2 ? 'w' : '-'}${n & 1 ? 'x' : '-'}`
export const modeText = (mode) => triple((mode >> 6) & 7) + triple((mode >> 3) & 7) + triple(mode & 7)

// Turns "../x", "x", "/a/b" into a full path.
function resolve(cwd, path = '') {
  if (!path || path === '~') return path === '~' ? START : cwd
  const parts = (path.startsWith('/') ? path : `${cwd}/${path}`).split('/')
  const out = []
  for (const part of parts) {
    if (!part || part === '.') continue
    if (part === '..') out.pop()
    else out.push(part)
  }
  return `/${out.join('/')}`
}

// Both problem files are fixed (others can't read salaries; only the owner can change the script).
const isFixed = (files) =>
  (files['/srv/shared/salaries.csv'].mode & 0o007) === 0 &&
  (files['/srv/shared/backup.sh'].mode & 0o022) === 0 &&
  (files['/srv/shared/backup.sh'].mode & 0o100) !== 0

const childrenOf = (files, dir) =>
  Object.keys(files)
    .filter((path) => path !== dir && path.startsWith(dir === '/' ? '/' : `${dir}/`) && !path.slice(dir === '/' ? 1 : dir.length + 1).includes('/'))
    .sort()
const nameOf = (path) => path.split('/').pop()

// chmod with numbers (640) or letters (o-rwx, g-w, u+x, go=r).
function applyMode(current, modeArg) {
  if (/^[0-7]{3}$/.test(modeArg)) return parseInt(modeArg, 8)
  const match = /^([ugoa]*)([+\-=])([rwx]+)$/.exec(modeArg)
  if (!match) return null
  const [, whoRaw, op, perms] = match
  const who = whoRaw === '' || whoRaw.includes('a') ? 'ugo' : whoRaw
  let bits = 0
  if (perms.includes('r')) bits |= 4
  if (perms.includes('w')) bits |= 2
  if (perms.includes('x')) bits |= 1
  let mode = current
  for (const [letter, shift] of [['u', 6], ['g', 3], ['o', 0]]) {
    if (!who.includes(letter)) continue
    const mask = bits << shift
    if (op === '+') mode |= mask
    if (op === '-') mode &= ~mask
    if (op === '=') mode = (mode & ~(7 << shift)) | mask
  }
  return mode
}

// Runs one command line. Returns { machine, output: [lines], clear }.
// "t" translates messages.
export function run(machine, line, t) {
  const [command, ...args] = line.trim().split(/\s+/)
  const files = machine.files
  const next = { ...machine, ran: [...machine.ran, line.trim()] }
  const out = (...lines) => ({ machine: next, output: lines })

  switch (command) {
    case undefined:
    case '':
      return { machine, output: [] }
    case 'help':
      return out(...t('terminal.helpText').split('\n'))
    case 'pwd':
      return out(machine.cwd)
    case 'whoami':
      return out('learner')
    case 'clear':
      return { machine: next, output: [], clear: true }
    case 'cd': {
      const target = resolve(machine.cwd, args[0] ?? '~')
      if (files[target]?.type !== 'dir') return out(t('terminal.noDir', { path: args[0] }))
      return { machine: { ...next, cwd: target }, output: [] }
    }
    case 'ls': {
      const long = args.includes('-l') || args.includes('-la') || args.includes('-al')
      const pathArg = args.find((a) => !a.startsWith('-'))
      const target = resolve(machine.cwd, pathArg)
      const entry = files[target]
      if (!entry) return out(t('terminal.notFound', { path: pathArg }))
      const paths = entry.type === 'dir' ? childrenOf(files, target) : [target]
      if (!long) return out(paths.map(nameOf).join('  ') || '')
      if (isFixed(files) && paths.some((path) => path.startsWith('/srv/shared/'))) next.verified = true
      return out(
        ...paths.map((path) => {
          const f = files[path]
          if (f.type === 'dir') return `drwxr-xr-x  root   root    ${nameOf(path)}/`
          return `-${modeText(f.mode)}  ${f.owner.padEnd(6)} ${f.group.padEnd(7)} ${nameOf(path)}`
        }),
      )
    }
    case 'cat': {
      const target = resolve(machine.cwd, args[0])
      const f = files[target]
      if (!f) return out(t('terminal.notFound', { path: args[0] }))
      if (f.type === 'dir') return out(t('terminal.isDir', { path: args[0] }))
      return out(...f.text.split('\n'))
    }
    case 'chmod': {
      const [modeArg, fileArg] = args
      if (!modeArg || !fileArg) return out(t('terminal.chmodUsage'))
      const target = resolve(machine.cwd, fileArg)
      const f = files[target]
      if (!f || f.type !== 'file') return out(t('terminal.notFound', { path: fileArg }))
      const mode = applyMode(f.mode, modeArg)
      if (mode === null) return out(t('terminal.badMode', { mode: modeArg }))
      const changed = { ...files, [target]: { ...f, mode } }
      return { machine: { ...next, files: changed, verified: next.verified && isFixed(changed) }, output: [] }
    }
    default:
      return out(t('terminal.unknown', { command }))
  }
}

// The objectives tick themselves off when the machine is in the right state.
const fileMode = (m, path) => m.files[path].mode
const ranAfter = (m, test) => m.ran.some(test)
export const OBJECTIVES = [
  { id: 'cd', done: (m) => m.cwd === '/srv/shared' || ranAfter(m, (l) => /^cd\s+\/srv\/shared\/?$/.test(l)) },
  { id: 'list', done: (m) => ranAfter(m, (l) => /^ls\s+.*-l|^ls\s+-l/.test(l)) },
  // Salaries: others get nothing, and only owner + group may write.
  { id: 'salaries', done: (m) => (fileMode(m, '/srv/shared/salaries.csv') & 0o007) === 0 },
  // Backup script: nobody except the owner may change it, but it must stay runnable for the owner.
  { id: 'backup', done: (m) => (fileMode(m, '/srv/shared/backup.sh') & 0o022) === 0 && (fileMode(m, '/srv/shared/backup.sh') & 0o100) !== 0 },
  // Check your work: ls -l of the shared folder after both fixes.
  { id: 'verify', done: (m) => m.verified && isFixed(m.files) },
]
