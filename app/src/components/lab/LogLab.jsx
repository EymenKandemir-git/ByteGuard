// The Log Detective lab: search 200 log lines to find the attacker, the hacked
// account and the moment they got in, then choose the first response.
import { CheckCircle2, Filter, Search, ShieldCheck } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { QUESTIONS, buildLog } from '../../data/logLab.js'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import { useProgress } from '../../progress.jsx'
import { useSettings } from '../../settings.jsx'
import { play } from '../../sound.js'
import { primaryButton } from '../ui.jsx'
import { FinishScreen, TopBar } from '../lesson/LessonPlayer.jsx'

function shuffledOrder(length) {
  const arr = Array.from({ length }, (_, i) => i)
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export default function LogLab({ finish, exitTo }) {
  const { t } = useI18n()
  const navigate = useNavigate()
  const progress = useProgress()
  const { sound } = useSettings()
  const log = useMemo(() => buildLog(), [])

  const [query, setQuery] = useState('')
  const [onlyFailures, setOnlyFailures] = useState(false)
  const [order] = useState(() => Object.fromEntries(QUESTIONS.map((q) => [q.id, shuffledOrder(q.options.length)])))
  const [answers, setAnswers] = useState({}) // question id -> picked index
  const [solved, setSolved] = useState([]) // question ids answered right
  const [wrong, setWrong] = useState({}) // question id -> true when the last try was wrong
  const [mistakes, setMistakes] = useState(0)
  const [summary, setSummary] = useState(null)

  const q = query.trim().toLowerCase()
  const shown = log
    .map((line, index) => ({ line, index }))
    .filter(({ line }) => (!q || line.toLowerCase().includes(q)) && (!onlyFailures || /failed|invalid/i.test(line)))

  function answer(question, index) {
    if (solved.includes(question.id)) return
    setAnswers({ ...answers, [question.id]: index })
    if (index === question.answer) {
      play('correct', sound)
      setSolved([...solved, question.id])
      setWrong({ ...wrong, [question.id]: false })
    } else {
      play('wrong', sound)
      setMistakes((n) => n + 1)
      setWrong({ ...wrong, [question.id]: true })
    }
  }

  function quit() {
    if (solved.length === 0 || window.confirm(t('lesson.quitConfirm'))) navigate(exitTo)
  }

  if (summary) {
    return <FinishScreen summary={summary} accuracy={Math.round((QUESTIONS.length / (QUESTIONS.length + mistakes)) * 100)} perfect={mistakes === 0} practice={false} exitTo={exitTo} />
  }

  const allSolved = solved.length === QUESTIONS.length
  // Only the next unsolved question is open, like steps of an investigation.
  const openIndex = QUESTIONS.findIndex((question) => !solved.includes(question.id))

  // Shows the search word highlighted inside a line.
  function highlight(line) {
    if (!q) return line
    const at = line.toLowerCase().indexOf(q)
    return (
      <>
        {line.slice(0, at)}
        <mark className="rounded bg-xp/40 text-inherit">{line.slice(at, at + q.length)}</mark>
        {line.slice(at + q.length)}
      </>
    )
  }

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar percent={(solved.length / QUESTIONS.length) * 100} practice onQuit={quit} />

      <main id="main" className="mx-auto grid w-full max-w-6xl flex-1 gap-5 px-4 pb-32 pt-6 lg:grid-cols-[20rem_1fr]">
        <div className="space-y-4">
          <section className="rounded-2xl border-b-4 border-lab-dark bg-linear-to-br from-lab-dark to-lab p-5 text-white shadow-md">
            <p className="text-xs font-bold font-mono opacity-90">{t('logLab.title')}</p>
            <h1 className="mt-1 font-display text-xl font-extrabold">{t('logLab.mission')}</h1>
            <p className="mt-2 text-sm leading-relaxed">{t('logLab.goal')}</p>
          </section>

          {QUESTIONS.map((question, i) => {
            const isSolved = solved.includes(question.id)
            const open = i === openIndex
            if (!isSolved && !open) return null
            return (
              <section key={question.id} className="animate-pop rounded-2xl border border-slate-200 bg-white p-4 dark:border-line dark:bg-card-dark">
                <h2 className="flex items-start gap-2 font-display font-extrabold">
                  {isSolved && <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" aria-hidden="true" />}
                  {i + 1}. {t(`logLab.questions.${question.id}.q`)}
                </h2>
                <div className="mt-3 grid gap-2" role="radiogroup">
                  {(order[question.id] ?? question.options.map((_, idx) => idx)).map((index) => {
                    const option = question.options[index]
                    const label = question.id === 'action' ? t(`logLab.actions.${option}`) : option
                    const picked = answers[question.id] === index
                    return (
                      <button
                        key={option}
                        type="button"
                        role="radio"
                        aria-checked={picked}
                        disabled={isSolved}
                        onClick={() => answer(question, index)}
                        className={`rounded-xl border-[1.5px] px-3 py-2 text-left text-sm font-semibold ${
                          picked && isSolved
                            ? 'border-success bg-success/10'
                            : picked && wrong[question.id]
                              ? 'animate-shake border-alert bg-alert/10'
                              : 'border-slate-300 hover:bg-slate-50 dark:border-line-strong dark:hover:bg-slate-800'
                        } ${question.id !== 'action' ? 'font-mono' : ''}`}
                      >
                        {label}
                      </button>
                    )
                  })}
                </div>
                {wrong[question.id] && !finish.challenge && <p className="mt-2 text-sm text-alert">{t(`logLab.questions.${question.id}.tip`)}</p>}
                {isSolved && <p className="mt-2 text-sm text-success-dark dark:text-success">{t(`logLab.questions.${question.id}.why`)}</p>}
              </section>
            )
          })}

          <p className="flex items-start gap-2 rounded-xl bg-xp/15 px-3 py-2 text-xs font-semibold text-xp-dark dark:text-xp">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {t('logLab.rules')}
          </p>
        </div>

        {/* The log viewer */}
        <section className="flex flex-col overflow-hidden rounded-2xl border-[1.5px] border-slate-700 bg-midnight shadow-lg" aria-label={t('logLab.viewer')}>
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-700 p-2">
            <label className="flex min-w-48 flex-1 items-center gap-2 rounded-lg bg-slate-800 px-2 py-1.5 text-slate-200">
              <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="sr-only">{t('logLab.search')}</span>
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('logLab.search')} className="w-full bg-transparent font-mono text-sm outline-none" spellCheck={false} />
            </label>
            <button
              type="button"
              aria-pressed={onlyFailures}
              onClick={() => setOnlyFailures(!onlyFailures)}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold ${onlyFailures ? 'bg-alert text-white' : 'bg-slate-800 text-slate-200'}`}
            >
              <Filter className="h-3.5 w-3.5" aria-hidden="true" /> {t('logLab.onlyFailures')}
            </button>
            <span className="text-xs text-slate-400">{t('logLab.count', { shown: shown.length, total: log.length })}</span>
          </div>
          <div className="h-[28rem] overflow-y-auto p-2 font-mono text-xs leading-relaxed text-slate-200 sm:text-[13px]">
            {shown.map(({ line, index }) => (
              <div key={index} className={`flex gap-3 whitespace-pre rounded px-1 ${/Accepted password/.test(line) && solved.includes('time') ? 'bg-alert/25' : ''}`}>
                <span className="w-8 shrink-0 select-none text-right text-slate-500">{index + 1}</span>
                <span>{highlight(line)}</span>
              </div>
            ))}
            {shown.length === 0 && <p className="p-3 text-slate-400">{t('logLab.noMatches')}</p>}
          </div>
        </section>
      </main>

      {allSolved && (
        <footer className="fixed inset-x-0 bottom-0 animate-slide-up border-t-[1.5px] border-success/40 bg-green-50 dark:bg-green-950" aria-live="polite">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-success-dark dark:text-success">
              <p className="font-display text-lg font-extrabold">{t('logLab.doneTitle')}</p>
              <p className="text-sm text-slate-700 dark:text-slate-300">{t('logLab.doneText')}</p>
            </div>
            <button type="button" className={`${primaryButton} sm:w-56`} onClick={() => setSummary(progress.finishStep({ ...finish, perfect: mistakes === 0 }))} autoFocus>
              {t('firewall.finish')}
            </button>
          </div>
        </footer>
      )}
    </div>
  )
}
