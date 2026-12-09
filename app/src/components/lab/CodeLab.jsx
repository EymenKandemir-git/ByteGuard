// The Code review lab: for each snippet, tap the vulnerable line, then choose
// the right fix. Wrong picks give a tip and count as mistakes.
import { Bug, CheckCircle2, ShieldCheck, Wrench } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useSnippets } from '../../data/localized.js'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import { useProgress } from '../../progress.jsx'
import { useSettings } from '../../settings.jsx'
import { play } from '../../sound.js'
import { primaryButton } from '../ui.jsx'
import { FinishScreen, TopBar } from '../lesson/LessonPlayer.jsx'

export default function CodeLab({ finish, exitTo }) {
  const { t } = useI18n()
  const navigate = useNavigate()
  const progress = useProgress()
  const { sound } = useSettings()

  const SNIPPETS = useSnippets()
  const [index, setIndex] = useState(0)
  const [phase, setPhase] = useState('line') // line | fix | done
  const [wrongLine, setWrongLine] = useState(null)
  const [wrongFix, setWrongFix] = useState(null)
  const [mistakes, setMistakes] = useState(0)
  const [summary, setSummary] = useState(null)

  const snippet = SNIPPETS[index]
  const last = index + 1 >= SNIPPETS.length

  function pickLine(i) {
    if (phase !== 'line') return
    if (i === snippet.bad) {
      play('correct', sound)
      setPhase('fix')
      setWrongLine(null)
    } else {
      play('wrong', sound)
      setMistakes((n) => n + 1)
      setWrongLine(i)
    }
  }

  function pickFix(i) {
    if (phase !== 'fix') return
    if (i === snippet.answer) {
      play('correct', sound)
      setPhase('done')
      setWrongFix(null)
    } else {
      play('wrong', sound)
      setMistakes((n) => n + 1)
      setWrongFix(i)
    }
  }

  function next() {
    if (last) {
      setSummary(progress.finishStep({ ...finish, perfect: mistakes === 0 }))
      return
    }
    setIndex(index + 1)
    setPhase('line')
    setWrongLine(null)
    setWrongFix(null)
  }

  function quit() {
    if ((index === 0 && phase === 'line') || window.confirm(t('lesson.quitConfirm'))) navigate(exitTo)
  }

  if (summary) {
    return <FinishScreen summary={summary} accuracy={Math.round((SNIPPETS.length * 2 / (SNIPPETS.length * 2 + mistakes)) * 100)} perfect={mistakes === 0} practice={false} exitTo={exitTo} />
  }

  const solvedCount = index + (phase === 'done' ? 1 : 0)

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar percent={(solvedCount / SNIPPETS.length) * 100} practice onQuit={quit} />

      <main id="main" className="mx-auto w-full max-w-3xl flex-1 space-y-5 px-4 pb-40 pt-6">
        <section className="rounded-2xl border-b-4 border-lab-dark bg-linear-to-br from-lab-dark to-lab p-5 text-white shadow-md">
          <p className="text-xs font-bold font-mono opacity-90">
            {t('codeLab.title')} • {t('codeLab.count', { n: index + 1, total: SNIPPETS.length })}
          </p>
          <h1 className="mt-1 font-display text-xl font-extrabold">{phase === 'line' ? t('codeLab.findLine') : t('codeLab.pickFix')}</h1>
          <p className="mt-2 text-sm leading-relaxed">{t('codeLab.goal')}</p>
        </section>

        {/* The code: each line is a button */}
        <section className="overflow-hidden rounded-2xl border-[1.5px] border-slate-700 bg-midnight shadow-lg" aria-label={t('codeLab.code', { language: snippet.language })}>
          <div className="flex items-center justify-between border-b border-slate-700 px-3 py-2 text-xs text-slate-400">
            <span className="font-mono">{snippet.language}</span>
            {phase !== 'line' && (
              <span className="flex items-center gap-1 font-bold text-alert">
                <Bug className="h-3.5 w-3.5" aria-hidden="true" /> {snippet.name}
              </span>
            )}
          </div>
          <ol className="overflow-x-auto py-2 font-mono text-sm text-slate-100">
            {snippet.lines.map((line, i) => {
              const isBad = phase !== 'line' && i === snippet.bad
              const isWrong = wrongLine === i
              return (
                <li key={`${snippet.id}-${i}`}>
                  <button
                    type="button"
                    onClick={() => pickLine(i)}
                    disabled={phase !== 'line' || line === ''}
                    aria-label={t('codeLab.lineLabel', { n: i + 1, code: line || t('codeLab.empty') })}
                    className={`flex w-full gap-3 whitespace-pre px-3 py-1 text-left ${
                      isBad ? 'bg-alert/30' : isWrong ? 'animate-shake bg-slate-700' : phase === 'line' && line ? 'hover:bg-slate-800' : ''
                    }`}
                  >
                    <span className="w-6 shrink-0 select-none text-right text-slate-500">{i + 1}</span>
                    <span>{line || ' '}</span>
                  </button>
                </li>
              )
            })}
          </ol>
        </section>

        {wrongLine !== null && phase === 'line' && (
          <p className="text-sm font-semibold text-alert" role="status">
            {t('codeLab.notThatLine')} {!finish.challenge && snippet.tip}
          </p>
        )}

        {/* Choosing the fix */}
        {phase !== 'line' && (
          <section className="animate-pop space-y-2">
            <h2 className="flex items-center gap-2 font-display font-extrabold">
              <Wrench className="h-5 w-5 text-brand" aria-hidden="true" /> {t('codeLab.whichFix', { n: snippet.bad + 1 })}
            </h2>
            <div className="grid gap-2" role="radiogroup">
              {snippet.fixes.map((fix, i) => {
                const right = phase === 'done' && i === snippet.answer
                return (
                  <button
                    key={fix}
                    type="button"
                    role="radio"
                    aria-checked={right || wrongFix === i}
                    onClick={() => pickFix(i)}
                    disabled={phase === 'done'}
                    className={`overflow-x-auto whitespace-pre rounded-xl border-[1.5px] px-3 py-2.5 text-left font-mono text-xs sm:text-sm ${
                      right ? 'border-success bg-success/10' : wrongFix === i ? 'animate-shake border-alert bg-alert/10' : 'border-slate-300 bg-white hover:bg-slate-50 dark:border-line-strong dark:bg-card-dark dark:hover:bg-slate-800'
                    }`}
                  >
                    {fix}
                  </button>
                )
              })}
            </div>
            {wrongFix !== null && phase === 'fix' && <p className="text-sm font-semibold text-alert" role="status">{t('codeLab.notThatFix')}</p>}
          </section>
        )}

        <p className="flex items-start gap-2 rounded-xl bg-xp/15 px-3 py-2 text-xs font-semibold text-xp-dark dark:text-xp">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {t('codeLab.rules')}
        </p>
      </main>

      {phase === 'done' && (
        <footer className="fixed inset-x-0 bottom-0 animate-slide-up border-t-[1.5px] border-success/40 bg-green-50 dark:bg-green-950" aria-live="polite">
          <div className="mx-auto flex max-w-3xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-success-dark dark:text-success">
              <p className="flex items-center gap-2 font-display text-lg font-extrabold">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" /> {t('codeLab.fixed', { name: snippet.name })}
              </p>
              <p className="text-sm text-slate-700 dark:text-slate-300">{snippet.explain}</p>
            </div>
            <button type="button" className={`${primaryButton} shrink-0 sm:w-56`} onClick={next} autoFocus>
              {last ? t('firewall.finish') : t('codeLab.next')}
            </button>
          </div>
        </footer>
      )}
    </div>
  )
}
