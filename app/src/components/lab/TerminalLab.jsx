// The "Fix the permissions" lab: a simulated Linux terminal. The learner types
// real commands (ls -l, cd, chmod...) and the objectives tick off by themselves.
import { CheckCircle2, Circle, Lightbulb, ShieldCheck } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { OBJECTIVES, newMachine, run } from '../../data/terminalLab.js'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import { useProgress } from '../../progress.jsx'
import { useSettings } from '../../settings.jsx'
import { play } from '../../sound.js'
import { primaryButton } from '../ui.jsx'
import { FinishScreen, TopBar } from '../lesson/LessonPlayer.jsx'

const QUICK = ['ls -l', 'pwd', 'cd /srv/shared', 'help']

export default function TerminalLab({ finish, exitTo }) {
  const { t } = useI18n()
  const navigate = useNavigate()
  const progress = useProgress()
  const { sound } = useSettings()

  const [machine, setMachine] = useState(newMachine)
  const [lines, setLines] = useState(() => [{ kind: 'out', text: t('terminal.welcome') }])
  const [input, setInput] = useState('')
  const [historyIndex, setHistoryIndex] = useState(null)
  const [hintLevel, setHintLevel] = useState(0)
  const [hintsUsed, setHintsUsed] = useState(0)
  const [summary, setSummary] = useState(null)
  const endRef = useRef(null)
  const inputRef = useRef(null)

  const done = OBJECTIVES.map((objective) => objective.done(machine))
  const allDone = done.every(Boolean)
  const current = OBJECTIVES.find((_, i) => !done[i])
  const prompt = `learner@lab:${machine.cwd.replace('/home/learner', '~')}$`

  // Keep the newest line in view.
  // Braces matter: newer browsers return a Promise from scrollIntoView, and React
  // must not receive anything back from an effect except a clean-up function.
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest' })
  }, [lines])

  function submit(event) {
    event.preventDefault()
    const before = done.filter(Boolean).length
    const result = run(machine, input, t)
    const after = OBJECTIVES.filter((objective) => objective.done(result.machine)).length
    if (after > before) play('correct', sound)
    setMachine(result.machine)
    setLines((old) => [...(result.clear ? [] : old), ...(result.clear ? [] : [{ kind: 'in', text: `${prompt} ${input}` }]), ...result.output.map((text) => ({ kind: 'out', text }))])
    setInput('')
    setHistoryIndex(null)
    setHintLevel(0)
  }

  // Arrow up / down walks through earlier commands, like a real terminal.
  function onKeyDown(event) {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
    event.preventDefault()
    const history = machine.ran
    if (history.length === 0) return
    let index = historyIndex ?? history.length
    index = event.key === 'ArrowUp' ? Math.max(0, index - 1) : Math.min(history.length, index + 1)
    setHistoryIndex(index)
    setInput(history[index] ?? '')
  }

  function hint() {
    setHintLevel((level) => Math.min(2, level + 1))
    setHintsUsed((n) => n + 1)
  }

  function finishLab() {
    setSummary(progress.finishStep({ ...finish, perfect: hintsUsed === 0 }))
  }

  function quit() {
    if (machine.ran.length === 0 || window.confirm(t('lesson.quitConfirm'))) navigate(exitTo)
  }

  if (summary) {
    return <FinishScreen summary={summary} accuracy={hintsUsed === 0 ? 100 : Math.max(50, 100 - hintsUsed * 10)} perfect={hintsUsed === 0} practice={false} exitTo={exitTo} />
  }

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar percent={(done.filter(Boolean).length / OBJECTIVES.length) * 100} practice onQuit={quit} />

      <main id="main" className="mx-auto grid w-full max-w-5xl flex-1 gap-5 px-4 pb-32 pt-6 lg:grid-cols-[18rem_1fr]">
        {/* Left: mission, objectives, rules */}
        <div className="space-y-4">
          <section className="rounded-2xl border-b-4 border-lab-dark bg-linear-to-br from-lab-dark to-lab p-5 text-white shadow-md">
            <p className="text-xs font-bold font-mono opacity-90">{t('terminal.title')}</p>
            <h1 className="mt-1 font-display text-xl font-extrabold">{t('terminal.mission')}</h1>
            <p className="mt-2 text-sm leading-relaxed">{t('terminal.goal')}</p>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-line dark:bg-card-dark">
            <h2 className="font-display font-extrabold">{t('terminal.objectives')}</h2>
            <ul className="mt-3 space-y-2">
              {OBJECTIVES.map((objective, i) => (
                <li key={objective.id} className={`flex items-start gap-2 text-sm ${done[i] ? 'text-success-dark dark:text-success' : ''}`}>
                  {done[i] ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> : <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />}
                  <span>
                    {t(`terminal.objectives_.${objective.id}`)}
                    <span className="sr-only"> ({done[i] ? t('learn.status.done') : t('learn.status.current')})</span>
                  </span>
                </li>
              ))}
            </ul>
            {current && !finish.challenge && (
              <div className="mt-4">
                <button type="button" onClick={hint} disabled={hintLevel >= 2} className="inline-flex items-center gap-1.5 rounded-lg bg-xp/15 px-3 py-1.5 text-sm font-bold text-xp-dark disabled:opacity-60 dark:text-xp">
                  <Lightbulb className="h-4 w-4" aria-hidden="true" /> {t('terminal.hint', { n: Math.min(hintLevel + 1, 2) })}
                </button>
                {hintLevel >= 1 && <p className="mt-2 text-sm">{t(`terminal.hints.${current.id}.nudge`)}</p>}
                {hintLevel >= 2 && <p className="mt-1 rounded-lg bg-midnight px-2 py-1 font-mono text-sm text-slate-100">{t(`terminal.hints.${current.id}.command`)}</p>}
              </div>
            )}
          </section>

          <p className="flex items-start gap-2 rounded-xl bg-xp/15 px-3 py-2 text-xs font-semibold text-xp-dark dark:text-xp">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {t('terminal.rules')}
          </p>
        </div>

        {/* Right: the terminal */}
        <section className="flex min-h-96 flex-col overflow-hidden rounded-2xl border-[1.5px] border-slate-700 bg-midnight shadow-lg" aria-label={t('terminal.title')}>
          <div className="flex items-center gap-1.5 border-b border-slate-700 px-3 py-2">
            <span className="h-3 w-3 rounded-full bg-alert" aria-hidden="true" />
            <span className="h-3 w-3 rounded-full bg-xp" aria-hidden="true" />
            <span className="h-3 w-3 rounded-full bg-success" aria-hidden="true" />
            <span className="ml-2 font-mono text-xs text-slate-400">learner@lab (simulated)</span>
          </div>
          <div className="flex-1 overflow-y-auto p-3 font-mono text-sm leading-relaxed text-slate-100" onClick={() => inputRef.current?.focus()} role="log" aria-live="polite">
            {lines.map((line, i) => (
              <pre key={i} className={`whitespace-pre-wrap break-all ${line.kind === 'in' ? 'text-brand' : ''}`}>
                {line.text}
              </pre>
            ))}
            <form onSubmit={submit} className="flex items-center gap-2">
              <label htmlFor="terminal-input" className="shrink-0 text-brand">
                {prompt}
              </label>
              <input
                id="terminal-input"
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKeyDown}
                autoFocus
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                className="min-w-0 flex-1 bg-transparent text-slate-100 outline-none"
              />
            </form>
            <div ref={endRef} />
          </div>
          {/* Quick commands, handy on phones */}
          <div className="flex flex-wrap gap-2 border-t border-slate-700 p-2">
            {QUICK.map((command) => (
              <button
                key={command}
                type="button"
                onClick={() => {
                  setInput(command)
                  inputRef.current?.focus()
                }}
                className="rounded-lg bg-slate-800 px-2.5 py-1 font-mono text-xs text-slate-200 hover:bg-slate-700"
              >
                {command}
              </button>
            ))}
          </div>
        </section>
      </main>

      {allDone && (
        <footer className="fixed inset-x-0 bottom-0 animate-slide-up border-t-[1.5px] border-success/40 bg-green-50 dark:bg-green-950" aria-live="polite">
          <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-success-dark dark:text-success">
              <p className="font-display text-lg font-extrabold">{t('terminal.doneTitle')}</p>
              <p className="text-sm text-slate-700 dark:text-slate-300">{t('terminal.doneText')}</p>
            </div>
            <button type="button" className={`${primaryButton} sm:w-56`} onClick={finishLab} autoFocus>
              {t('firewall.finish')}
            </button>
          </div>
        </footer>
      )}
    </div>
  )
}
