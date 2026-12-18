// /labs/sandbox  Free Sandbox Terminal + Searchable Command Reference.
// Safe in-browser Linux shell supporting 35+ commands, pipes (|), redirection (>, >>),
// Tab autocomplete, and command history, plus synced Lab Notes drawer.
import { ArrowLeft, BookOpen, RotateCcw, Search, Terminal } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import LabNotesDrawer from '../components/lab/LabNotesDrawer.jsx'
import { Card, secondaryButton } from '../components/ui.jsx'
import { COMMANDS, COMMAND_CATEGORIES, pickCmdDesc } from '../data/commands.js'
import { createSandboxFs, runSandboxLine, tabComplete } from '../data/sandboxShell.js'
import { useI18n } from '../i18n/I18nProvider.jsx'

const QUICK_COMMANDS = [
  'ls -la',
  'cat welcome.txt',
  'grep Failed /var/log/auth.log | wc -l',
  'cat /etc/passwd | cut -d: -f1 | sort',
  'ss -tuln',
  'ip a',
  'help',
]

const COMMAND_NAMES = COMMANDS.map((c) => c.cmd)

export default function SandboxTerminalPage() {
  const { t, language } = useI18n()
  const stateRef = useRef({ fs: createSandboxFs(), cwd: '/home/learner', history: [] })
  const [cwd, setCwd] = useState('/home/learner')
  const [lines, setLines] = useState(() => [{ kind: 'info', text: t('sandbox.welcome') }])
  const [input, setInput] = useState('')
  const [histIdx, setHistIdx] = useState(-1)
  const [refQuery, setRefQuery] = useState('')
  const [refCat, setRefCat] = useState('all')
  const endRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [lines])

  function run(raw) {
    const cmd = raw.trim()
    const prompt = `learner@sandbox:${stateRef.current.cwd.replace('/home/learner', '~')}$ ${raw}`
    if (!cmd) {
      setLines((prev) => [...prev, { kind: 'cmd', text: prompt }])
      return
    }
    stateRef.current.history.push(cmd)
    setHistIdx(-1)
    const result = runSandboxLine(cmd, stateRef.current)
    setCwd(stateRef.current.cwd)
    if (result.clear) {
      setLines([])
      return
    }
    const next = [{ kind: 'cmd', text: prompt }]
    if (result.out) next.push({ kind: 'out', text: result.out })
    if (result.err) next.push({ kind: 'err', text: result.err })
    setLines((prev) => [...prev, ...next])
  }

  function submit(event) {
    event.preventDefault()
    run(input)
    setInput('')
  }

  function onKeyDown(event) {
    const history = stateRef.current.history
    if (event.key === 'Tab') {
      event.preventDefault()
      setInput((cur) => tabComplete(cur, stateRef.current, COMMAND_NAMES))
    } else if (event.key === 'ArrowUp' && history.length) {
      event.preventDefault()
      const next = histIdx < 0 ? history.length - 1 : Math.max(0, histIdx - 1)
      setHistIdx(next)
      setInput(history[next])
    } else if (event.key === 'ArrowDown' && histIdx >= 0) {
      event.preventDefault()
      if (histIdx + 1 >= history.length) {
        setHistIdx(-1)
        setInput('')
      } else {
        setHistIdx(histIdx + 1)
        setInput(history[histIdx + 1])
      }
    }
  }

  function resetFs() {
    stateRef.current = { fs: createSandboxFs(), cwd: '/home/learner', history: [] }
    setCwd('/home/learner')
    setLines([{ kind: 'info', text: t('sandbox.welcome') }])
    setInput('')
    inputRef.current?.focus()
  }

  const q = refQuery.trim().toLowerCase()
  const filteredCommands = COMMANDS.filter(
    (c) =>
      (refCat === 'all' || c.cat === refCat) &&
      (!q || c.cmd.includes(q) || c.example.toLowerCase().includes(q) || pickCmdDesc(c, language).toLowerCase().includes(q)),
  )

  return (
    <div className="min-h-screen bg-page text-ink">
      <header className="border-b-[1.5px] border-line bg-card px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link to="/labs" className={secondaryButton}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t('nav.labs')}
            </Link>
            <div>
              <h1 className="flex items-center gap-2 font-display text-lg font-extrabold sm:text-xl">
                <Terminal className="h-5 w-5 text-brand-ink" aria-hidden="true" /> {t('sandbox.title')}
              </h1>
            </div>
          </div>
          <button type="button" onClick={resetFs} className={secondaryButton}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> {t('sandbox.reset')}
          </button>
        </div>
      </header>

      <main id="main" className="mx-auto grid max-w-[1600px] gap-5 p-4 sm:p-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
        {/* Left: Interactive Terminal */}
        <section className="flex min-h-[70vh] flex-col overflow-hidden rounded-2xl border-[1.5px] border-slate-700 bg-midnight text-slate-100 shadow-lg">
          <div className="flex items-center justify-between border-b border-slate-700 px-4 py-2.5 text-xs font-mono text-slate-400">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-alert" />
              <span className="h-2.5 w-2.5 rounded-full bg-xp" />
              <span className="h-2.5 w-2.5 rounded-full bg-success" />
              <span className="ml-2">learner@byteguard-sandbox:{cwd.replace('/home/learner', '~')}</span>
            </div>
            <span>bash (simulated)</span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 font-mono text-sm leading-relaxed" onClick={() => inputRef.current?.focus()}>
            {lines.map((line, i) => (
              <pre
                key={i}
                className={`whitespace-pre-wrap break-words ${
                  line.kind === 'err' ? 'text-rose-400' : line.kind === 'cmd' ? 'font-bold text-teal-300' : line.kind === 'info' ? 'text-slate-400' : 'text-slate-100'
                }`}
              >
                {line.text}
              </pre>
            ))}
            <div ref={endRef} />
          </div>

          {/* Quick-run chips */}
          <div className="flex flex-wrap gap-1.5 border-t border-slate-800 bg-slate-900/70 px-3 py-2">
            {QUICK_COMMANDS.map((cmd) => (
              <button
                key={cmd}
                type="button"
                onClick={() => {
                  run(cmd)
                  inputRef.current?.focus()
                }}
                className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 font-mono text-xs text-teal-300 hover:border-teal-500 hover:bg-slate-700"
              >
                {cmd}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="flex items-center gap-2 border-t border-slate-700 bg-slate-950 px-4 py-3 font-mono text-sm">
            <span className="shrink-0 font-bold text-teal-400">{cwd.replace('/home/learner', '~')} $</span>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              autoFocus
              spellCheck={false}
              autoComplete="off"
              placeholder={t('sandbox.promptHint')}
              className="w-full bg-transparent text-slate-100 outline-none placeholder:text-slate-500"
            />
          </form>
        </section>

        {/* Right: Searchable Command Reference */}
        <Card className="flex max-h-[75vh] flex-col p-4">
          <h2 className="flex items-center gap-2 font-display text-base font-extrabold">
            <BookOpen className="h-4 w-4 text-brand-ink" aria-hidden="true" /> {t('sandbox.refTitle')}
          </h2>
          <label className="mt-3 flex items-center gap-2 rounded-xl border-[1.5px] border-line-strong bg-page px-3 py-1.5">
            <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
            <input
              value={refQuery}
              onChange={(e) => setRefQuery(e.target.value)}
              placeholder={t('sandbox.refSearch')}
              className="w-full bg-transparent text-sm outline-none"
            />
          </label>
          <div className="mt-2.5 flex flex-wrap gap-1">
            {COMMAND_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setRefCat(cat)}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  refCat === cat ? 'bg-brand text-on-brand' : 'bg-soft text-muted hover:text-ink'
                }`}
              >
                {t(`sandbox.categories.${cat}`)}
              </button>
            ))}
          </div>
          <ul className="mt-3 flex-1 divide-y divide-line overflow-y-auto pr-1">
            {filteredCommands.map((entry) => (
              <li key={entry.cmd} className="py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setInput(entry.example)
                      inputRef.current?.focus()
                    }}
                    className="font-mono text-sm font-bold text-brand-ink hover:underline"
                    title={entry.example}
                  >
                    {entry.cmd}
                  </button>
                  <code className="truncate rounded bg-soft px-1.5 py-0.5 font-mono text-[11px] text-muted">{entry.example}</code>
                </div>
                <p className="mt-0.5 text-xs text-muted">{pickCmdDesc(entry, language)}</p>
              </li>
            ))}
          </ul>
        </Card>
      </main>

      <LabNotesDrawer labId="sandbox" />
    </div>
  )
}
