// Safe in-browser Linux sandbox shell engine.
// Supports 35+ commands, pipes (|), output redirection (> and >>), and Tab completion.
// Zero real filesystem or network access — 100% deterministic & safe for learners.

export function createSandboxFs() {
  return {
    '/': { type: 'dir', mode: 0o755, owner: 'root', group: 'root' },
    '/home': { type: 'dir', mode: 0o755, owner: 'root', group: 'root' },
    '/home/learner': { type: 'dir', mode: 0o755, owner: 'learner', group: 'learner' },
    '/home/learner/welcome.txt': {
      type: 'file',
      mode: 0o644,
      owner: 'learner',
      group: 'learner',
      content:
        'Welcome to the ByteGuard Sandbox!\nTry exploring /var/log/auth.log, /etc/passwd, /srv/webapp, or /opt/scripts.\nTip: You can chain commands with pipes (|) and save output with > or >>.\nExample: grep Failed /var/log/auth.log | wc -l\n',
    },
    '/home/learner/.secret_note': {
      type: 'file',
      mode: 0o600,
      owner: 'learner',
      group: 'learner',
      content: 'Nice job using ls -a! Bonus clue: Qkd7bGludXhfc2FuZGJveF9wcm99\nTry: head -n 1 /home/learner/.secret_note | cut -d: -f2 | base64 -d\n',
    },
    '/etc': { type: 'dir', mode: 0o755, owner: 'root', group: 'root' },
    '/etc/passwd': {
      type: 'file',
      mode: 0o644,
      owner: 'root',
      group: 'root',
      content: [
        'root:x:0:0:root:/root:/bin/bash',
        'www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin',
        'learner:x:1000:1000:ByteGuard Learner:/home/learner:/bin/bash',
        'backup:x:1001:1001:Backup Service:/srv/backup:/usr/sbin/nologin',
        'audit:x:1002:1002:Security Auditor:/home/audit:/bin/bash',
      ].join('\n') + '\n',
    },
    '/etc/hosts': {
      type: 'file',
      mode: 0o644,
      owner: 'root',
      group: 'root',
      content: '127.0.0.1 localhost\n10.0.0.1 gateway.local\n10.0.0.25 shop.example.test\n',
    },
    '/var': { type: 'dir', mode: 0o755, owner: 'root', group: 'root' },
    '/var/log': { type: 'dir', mode: 0o755, owner: 'root', group: 'adm' },
    '/var/log/auth.log': {
      type: 'file',
      mode: 0o640,
      owner: 'root',
      group: 'adm',
      content: [
        'Dec 12 08:01:12 web01 sshd[410]: Accepted publickey for learner from 10.0.0.12 port 51204 ssh2',
        'Dec 12 08:14:02 web01 sshd[441]: Failed password for root from 203.0.113.45 port 49100 ssh2',
        'Dec 12 08:14:04 web01 sshd[442]: Failed password for root from 203.0.113.45 port 49101 ssh2',
        'Dec 12 08:14:06 web01 sshd[443]: Failed password for admin from 203.0.113.45 port 49102 ssh2',
        'Dec 12 08:14:08 web01 sshd[444]: Failed password for invalid user test from 203.0.113.45 port 49103 ssh2',
        'Dec 12 08:14:10 web01 sshd[445]: Failed password for backup from 203.0.113.45 port 49104 ssh2',
        'Dec 12 08:15:30 web01 sshd[450]: Accepted password for backup from 203.0.113.45 port 49120 ssh2',
        'Dec 12 08:16:01 web01 sudo[462]: backup : command not allowed ; TTY=pts/1 ; USER=root ; COMMAND=/bin/cat /etc/shadow',
        'Dec 12 08:22:19 web01 sshd[480]: Accepted publickey for audit from 10.0.0.15 port 52910 ssh2',
      ].join('\n') + '\n',
    },
    '/srv': { type: 'dir', mode: 0o755, owner: 'root', group: 'root' },
    '/srv/webapp': { type: 'dir', mode: 0o755, owner: 'www-data', group: 'www-data' },
    '/srv/webapp/config.env': {
      type: 'file',
      mode: 0o644,
      owner: 'www-data',
      group: 'www-data',
      content: 'APP_ENV=production\nPORT=8080\n# Notice: mode 644 means everyone can read this file! Try chmod 600.\nDB_HOST=10.0.0.50\n',
    },
    '/opt': { type: 'dir', mode: 0o755, owner: 'root', group: 'root' },
    '/opt/scripts': { type: 'dir', mode: 0o755, owner: 'root', group: 'root' },
    '/opt/scripts/check.sh': {
      type: 'file',
      mode: 0o755,
      owner: 'root',
      group: 'root',
      content: '#!/bin/sh\n# Simple health check\necho "Services OK"\n',
    },
  }
}

export function resolvePath(cwd, target) {
  if (!target || target === '~') return '/home/learner'
  const raw = target.startsWith('~/') ? `/home/learner/${target.slice(2)}` : target.startsWith('/') ? target : `${cwd}/${target}`
  const parts = []
  for (const seg of raw.split('/')) {
    if (!seg || seg === '.') continue
    if (seg === '..') parts.pop()
    else parts.push(seg)
  }
  return '/' + parts.join('/')
}

function formatMode(entry) {
  const prefix = entry.type === 'dir' ? 'd' : '-'
  const bits = entry.mode & 0o777
  const triad = (n) => `${n & 4 ? 'r' : '-'}${n & 2 ? 'w' : '-'}${n & 1 ? 'x' : '-'}`
  return prefix + triad((bits >> 6) & 7) + triad((bits >> 3) & 7) + triad(bits & 7)
}

function tokenize(segment) {
  const tokens = []
  let cur = ''
  let quote = null
  for (let i = 0; i < segment.length; i++) {
    const ch = segment[i]
    if (quote) {
      if (ch === quote) quote = null
      else cur += ch
    } else if (ch === '"' || ch === "'") {
      quote = ch
    } else if (/\s/.test(ch)) {
      if (cur) {
        tokens.push(cur)
        cur = ''
      }
    } else {
      cur += ch
    }
  }
  if (cur) tokens.push(cur)
  return tokens
}

function splitPipes(line) {
  const parts = []
  let cur = ''
  let quote = null
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (quote) {
      if (ch === quote) quote = null
      cur += ch
    } else if (ch === '"' || ch === "'") {
      quote = ch
      cur += ch
    } else if (ch === '|') {
      parts.push(cur.trim())
      cur = ''
    } else {
      cur += ch
    }
  }
  if (cur.trim()) parts.push(cur.trim())
  return parts
}

function childrenOf(fs, dir) {
  const prefix = dir === '/' ? '/' : `${dir}/`
  return Object.keys(fs)
    .filter((p) => p !== dir && p.startsWith(prefix) && !p.slice(prefix.length).includes('/'))
    .sort()
}

function runSingle(tokens, stdin, state) {
  const { fs } = state
  const cmd = tokens[0]
  const args = tokens.slice(1)
  const flags = new Set()
  const positional = []
  for (let i = 0; i < args.length; i++) {
    const a = args[i]
    if (a === '-n' && (cmd === 'head' || cmd === 'tail') && args[i + 1]) {
      positional.push('-n', args[++i])
    } else if (a.startsWith('-d') && cmd === 'cut') {
      positional.push(a.length > 2 ? a : `-d${args[++i] ?? ''}`)
    } else if (a.startsWith('-f') && cmd === 'cut') {
      positional.push(a.length > 2 ? a : `-f${args[++i] ?? ''}`)
    } else if (a.startsWith('-') && a.length > 1) {
      for (const ch of a.slice(1)) flags.add(ch)
    } else {
      positional.push(a)
    }
  }

  switch (cmd) {
    case 'pwd':
      return { out: state.cwd + '\n' }
    case 'whoami':
      return { out: 'learner\n' }
    case 'id':
      return { out: 'uid=1000(learner) gid=1000(learner) groups=1000(learner),4(adm)\n' }
    case 'hostname':
      return { out: 'byteguard-sandbox\n' }
    case 'uname':
      return { out: flags.has('a') ? 'Linux byteguard-sandbox 6.8.0-sandbox #1 SMP x86_64 GNU/Linux\n' : 'Linux\n' }
    case 'date':
      return { out: new Date().toUTCString() + '\n' }
    case 'env':
      return { out: `USER=learner\nHOME=/home/learner\nPWD=${state.cwd}\nSHELL=/bin/bash\nLANG=en_US.UTF-8\n` }
    case 'clear':
      return { clear: true, out: '' }
    case 'history':
      return { out: state.history.map((h, i) => `${String(i + 1).padStart(3, ' ')}  ${h}`).join('\n') + '\n' }
    case 'help':
      return {
        out: [
          'Available commands:',
          '  Files:       pwd, ls [-l -a], cd, cat, find, mkdir, touch, cp, mv, rm',
          '  Text/Logs:   grep [-i -n -c -v], head, tail, wc [-l -w], sort [-r], uniq [-c], cut, echo',
          '  Permissions: chmod <mode> <file>, whoami, id',
          '  System:      ps, uname [-a], hostname, date, env, history, clear',
          '  Network:     ip, ss, ping, dig, curl (safe simulations)',
          '  Security:    base64 [-d], strings',
          '  Features:    pipes (cmd1 | cmd2), redirection (> file, >> file), Tab autocomplete',
        ].join('\n') + '\n',
      }
    case 'cd': {
      const target = resolvePath(state.cwd, positional[0] ?? '~')
      const entry = fs[target]
      if (!entry) return { err: `cd: ${positional[0]}: No such file or directory\n` }
      if (entry.type !== 'dir') return { err: `cd: ${positional[0]}: Not a directory\n` }
      state.cwd = target
      return { out: '' }
    }
    case 'ls': {
      const target = resolvePath(state.cwd, positional[0] ?? state.cwd)
      const entry = fs[target]
      if (!entry) return { err: `ls: cannot access '${positional[0]}': No such file or directory\n` }
      const showAll = flags.has('a')
      const long = flags.has('l')
      const paths = entry.type === 'dir' ? childrenOf(fs, target) : [target]
      const visible = paths.filter((p) => {
        const name = p.split('/').pop()
        return showAll || !name.startsWith('.')
      })
      if (!long) return { out: visible.map((p) => p.split('/').pop()).join('  ') + (visible.length ? '\n' : '') }
      const lines = visible.map((p) => {
        const e = fs[p]
        const size = e.type === 'dir' ? 4096 : (e.content?.length ?? 0)
        return `${formatMode(e)} 1 ${e.owner.padEnd(8)} ${e.group.padEnd(8)} ${String(size).padStart(5)} Dec 12 08:30 ${p.split('/').pop()}`
      })
      return { out: lines.join('\n') + (lines.length ? '\n' : '') }
    }
    case 'cat': {
      if (!positional.length) return { out: stdin ?? '' }
      let out = ''
      for (const p of positional) {
        const full = resolvePath(state.cwd, p)
        const e = fs[full]
        if (!e) return { err: `cat: ${p}: No such file or directory\n` }
        if (e.type === 'dir') return { err: `cat: ${p}: Is a directory\n` }
        out += e.content
      }
      return { out }
    }
    case 'echo':
      return { out: positional.join(' ') + '\n' }
    case 'mkdir': {
      if (!positional[0]) return { err: 'mkdir: missing operand\n' }
      const full = resolvePath(state.cwd, positional[0])
      if (fs[full]) return { err: `mkdir: cannot create directory '${positional[0]}': File exists\n` }
      fs[full] = { type: 'dir', mode: 0o755, owner: 'learner', group: 'learner' }
      return { out: '' }
    }
    case 'touch': {
      if (!positional[0]) return { err: 'touch: missing file operand\n' }
      const full = resolvePath(state.cwd, positional[0])
      if (!fs[full]) fs[full] = { type: 'file', mode: 0o644, owner: 'learner', group: 'learner', content: '' }
      return { out: '' }
    }
    case 'cp': {
      if (positional.length < 2) return { err: 'cp: missing file operand\n' }
      const src = resolvePath(state.cwd, positional[0])
      const dst = resolvePath(state.cwd, positional[1])
      if (!fs[src] || fs[src].type !== 'file') return { err: `cp: cannot stat '${positional[0]}': No such file\n` }
      fs[dst] = { ...fs[src], owner: 'learner', group: 'learner' }
      return { out: '' }
    }
    case 'mv': {
      if (positional.length < 2) return { err: 'mv: missing file operand\n' }
      const src = resolvePath(state.cwd, positional[0])
      const dst = resolvePath(state.cwd, positional[1])
      if (!fs[src]) return { err: `mv: cannot stat '${positional[0]}': No such file\n` }
      fs[dst] = fs[src]
      delete fs[src]
      return { out: '' }
    }
    case 'rm': {
      if (!positional[0]) return { err: 'rm: missing operand\n' }
      const full = resolvePath(state.cwd, positional[0])
      if (!fs[full]) return { err: `rm: cannot remove '${positional[0]}': No such file\n` }
      if (fs[full].type === 'dir') return { err: `rm: cannot remove '${positional[0]}': Is a directory\n` }
      delete fs[full]
      return { out: '' }
    }
    case 'chmod': {
      if (positional.length < 2) return { err: 'chmod: usage: chmod <octal-mode> <file>\n' }
      const modeStr = positional[0]
      if (!/^[0-7]{3}$/.test(modeStr)) return { err: `chmod: invalid mode '${modeStr}' (use 3 octal digits like 600 or 755)\n` }
      const full = resolvePath(state.cwd, positional[1])
      if (!fs[full]) return { err: `chmod: cannot access '${positional[1]}': No such file\n` }
      fs[full] = { ...fs[full], mode: parseInt(modeStr, 8) }
      return { out: '' }
    }
    case 'find': {
      const start = resolvePath(state.cwd, positional[0] && !positional[0].startsWith('-') ? positional[0] : state.cwd)
      const nameIdx = args.indexOf('-name')
      const pattern = nameIdx >= 0 ? args[nameIdx + 1] : null
      const rx = pattern ? new RegExp('^' + pattern.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$') : null
      const matches = Object.keys(fs)
        .filter((p) => (start === '/' ? true : p === start || p.startsWith(`${start}/`)))
        .filter((p) => !rx || rx.test(p.split('/').pop()))
        .sort()
      return { out: matches.join('\n') + (matches.length ? '\n' : '') }
    }
    case 'grep': {
      const pattern = positional[0]
      if (!pattern) return { err: 'grep: missing pattern\n' }
      let text = stdin
      if (positional[1]) {
        const full = resolvePath(state.cwd, positional[1])
        if (!fs[full] || fs[full].type !== 'file') return { err: `grep: ${positional[1]}: No such file\n` }
        text = fs[full].content
      }
      const lines = (text ?? '').replace(/\n$/, '').split('\n').filter((l) => l !== '')
      const needle = flags.has('i') ? pattern.toLowerCase() : pattern
      const out = []
      lines.forEach((line, idx) => {
        const hay = flags.has('i') ? line.toLowerCase() : line
        const matched = hay.includes(needle)
        if (flags.has('v') ? !matched : matched) out.push(flags.has('n') ? `${idx + 1}:${line}` : line)
      })
      if (flags.has('c')) return { out: `${out.length}\n` }
      return { out: out.join('\n') + (out.length ? '\n' : '') }
    }
    case 'head':
    case 'tail': {
      let n = 10
      let fileArg = null
      for (let i = 0; i < positional.length; i++) {
        if (positional[i] === '-n' && positional[i + 1]) n = Math.max(1, Number(positional[++i]) || 10)
        else fileArg = positional[i]
      }
      let text = stdin
      if (fileArg) {
        const full = resolvePath(state.cwd, fileArg)
        if (!fs[full] || fs[full].type !== 'file') return { err: `${cmd}: ${fileArg}: No such file\n` }
        text = fs[full].content
      }
      const lines = (text ?? '').replace(/\n$/, '').split('\n')
      const sliced = cmd === 'head' ? lines.slice(0, n) : lines.slice(-n)
      return { out: sliced.join('\n') + '\n' }
    }
    case 'wc': {
      let text = stdin
      if (positional[0]) {
        const full = resolvePath(state.cwd, positional[0])
        if (!fs[full] || fs[full].type !== 'file') return { err: `wc: ${positional[0]}: No such file\n` }
        text = fs[full].content
      }
      const raw = text ?? ''
      const lines = raw ? raw.replace(/\n$/, '').split('\n').length : 0
      const words = raw.trim() ? raw.trim().split(/\s+/).length : 0
      const bytes = raw.length
      if (flags.has('l')) return { out: `${lines}\n` }
      if (flags.has('w')) return { out: `${words}\n` }
      return { out: `${lines} ${words} ${bytes}\n` }
    }
    case 'sort': {
      let text = stdin
      if (positional[0]) {
        const full = resolvePath(state.cwd, positional[0])
        if (!fs[full] || fs[full].type !== 'file') return { err: `sort: ${positional[0]}: No such file\n` }
        text = fs[full].content
      }
      const lines = (text ?? '').replace(/\n$/, '').split('\n').filter(Boolean).sort()
      if (flags.has('r')) lines.reverse()
      return { out: lines.join('\n') + (lines.length ? '\n' : '') }
    }
    case 'uniq': {
      const lines = (stdin ?? '').replace(/\n$/, '').split('\n').filter(Boolean)
      const out = []
      for (const line of lines) {
        if (out.length && out.at(-1).line === line) out.at(-1).count += 1
        else out.push({ line, count: 1 })
      }
      return { out: out.map((x) => (flags.has('c') ? `${String(x.count).padStart(4)} ${x.line}` : x.line)).join('\n') + (out.length ? '\n' : '') }
    }
    case 'cut': {
      let delim = '\t'
      let field = 1
      let fileArg = null
      for (const p of positional) {
        if (p.startsWith('-d')) delim = p.slice(2) || '\t'
        else if (p.startsWith('-f')) field = Math.max(1, Number(p.slice(2)) || 1)
        else fileArg = p
      }
      let text = stdin
      if (fileArg) {
        const full = resolvePath(state.cwd, fileArg)
        if (!fs[full] || fs[full].type !== 'file') return { err: `cut: ${fileArg}: No such file\n` }
        text = fs[full].content
      }
      const lines = (text ?? '').replace(/\n$/, '').split('\n').map((l) => (l.split(delim)[field - 1] ?? '').trim())
      return { out: lines.join('\n') + '\n' }
    }
    case 'base64': {
      const text = (stdin ?? positional.join(' ')).trim()
      if (flags.has('d')) {
        try {
          return { out: atob(text) + '\n' }
        } catch {
          return { err: 'base64: invalid input\n' }
        }
      }
      return { out: btoa(text) + '\n' }
    }
    case 'strings': {
      let text = stdin
      if (positional[0]) {
        const full = resolvePath(state.cwd, positional[0])
        if (!fs[full] || fs[full].type !== 'file') return { err: `strings: ${positional[0]}: No such file\n` }
        text = fs[full].content
      }
      return { out: (text ?? '').match(/[\x20-\x7e]{4,}/g)?.join('\n') + '\n' }
    }
    case 'ps':
      return {
        out: [
          'USER       PID %CPU %MEM COMMAND',
          'root         1  0.0  0.1 /sbin/init',
          'root       402  0.1  0.4 /usr/sbin/sshd -D',
          'www-data   512  0.4  1.2 node /srv/webapp/server.js',
          'learner    820  0.0  0.2 -bash',
        ].join('\n') + '\n',
      }
    case 'ip':
      return {
        out: [
          '1: lo: <LOOPBACK,UP> inet 127.0.0.1/8',
          '2: eth0: <BROADCAST,MULTICAST,UP> inet 10.0.0.12/24 brd 10.0.0.255',
        ].join('\n') + '\n',
      }
    case 'ss':
    case 'netstat':
      return {
        out: [
          'Netid State  Local Address:Port   Process',
          'tcp   LISTEN 0.0.0.0:22           sshd',
          'tcp   LISTEN 127.0.0.1:8080       node',
          'tcp   LISTEN 0.0.0.0:443          nginx',
        ].join('\n') + '\n',
      }
    case 'ping': {
      const host = positional[0] ?? 'gateway.local'
      return {
        out: [
          `PING ${host} (10.0.0.1) 56(84) bytes of data.`,
          `64 bytes from ${host}: icmp_seq=1 ttl=64 time=1.2 ms`,
          `64 bytes from ${host}: icmp_seq=2 ttl=64 time=1.1 ms`,
          '--- simulated ping statistics: 2 transmitted, 2 received, 0% packet loss ---',
        ].join('\n') + '\n',
      }
    }
    case 'dig': {
      const domain = positional[0] ?? 'shop.example.test'
      return {
        out: [
          `;; QUESTION SECTION:`,
          `;${domain}. IN A`,
          `;; ANSWER SECTION:`,
          `${domain}. 300 IN A 10.0.0.25`,
          `;; (simulated DNS response)`,
        ].join('\n') + '\n',
      }
    }
    case 'curl': {
      const url = positional[0] ?? 'https://shop.example.test'
      return {
        out: [
          `HTTP/2 200 OK`,
          `content-type: text/html; charset=utf-8`,
          `strict-transport-security: max-age=31536000`,
          `x-frame-options: DENY`,
          `x-content-type-options: nosniff`,
          `# Simulated response for ${url}`,
        ].join('\n') + '\n',
      }
    }
    default:
      return { err: `${cmd}: command not found (type "help" to see available commands)\n` }
  }
}

export function runSandboxLine(rawLine, state) {
  const line = rawLine.trim()
  if (!line) return { out: '', err: '' }

  // Support output redirection (> or >>) at end of pipeline
  let redirect = null
  let pipelineStr = line
  const redirMatch = line.match(/\s(>>|>)\s+([^\s]+)$/)
  if (redirMatch) {
    redirect = { append: redirMatch[1] === '>>', target: redirMatch[2] }
    pipelineStr = line.slice(0, redirMatch.index).trim()
  }

  const segments = splitPipes(pipelineStr)
  let stdin = ''
  for (const seg of segments) {
    const tokens = tokenize(seg)
    if (!tokens.length) continue
    const res = runSingle(tokens, stdin, state)
    if (res.clear) return { clear: true, out: '', err: '' }
    if (res.err) return { out: '', err: res.err }
    stdin = res.out ?? ''
  }

  if (redirect) {
    const full = resolvePath(state.cwd, redirect.target)
    const prev = state.fs[full]?.type === 'file' ? state.fs[full].content : ''
    state.fs[full] = {
      type: 'file',
      mode: state.fs[full]?.mode ?? 0o644,
      owner: 'learner',
      group: 'learner',
      content: redirect.append ? prev + stdin : stdin,
    }
    return { out: '', err: '' }
  }

  return { out: stdin, err: '' }
}

export function tabComplete(input, state, commandNames) {
  const parts = input.split(/\s+/)
  const last = parts.at(-1) ?? ''
  if (parts.length <= 1) {
    const match = commandNames.find((c) => c.startsWith(last))
    return match ? match + ' ' : input
  }
  const dirPart = last.includes('/') ? last.slice(0, last.lastIndexOf('/') + 1) : ''
  const basePart = last.includes('/') ? last.slice(last.lastIndexOf('/') + 1) : last
  const dir = resolvePath(state.cwd, dirPart || state.cwd)
  const candidates = childrenOf(state.fs, dir).map((p) => p.split('/').pop())
  const match = candidates.find((name) => name.startsWith(basePart))
  if (!match) return input
  parts[parts.length - 1] = dirPart + match + (state.fs[resolvePath(dir, match)]?.type === 'dir' ? '/' : '')
  return parts.join(' ')
}
