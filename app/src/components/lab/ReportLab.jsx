// The capstone report (curriculum Unit 12.4 and §10 "Capstones: rubric-based").
// The learner writes a one-page incident summary as a form: what happened,
// affected accounts, root cause, actions, improvements, a summary and a
// reflection. A rubric grades it (10 points, 8 to pass) and explains each line.
import { CheckCircle2, ClipboardList, Printer, XCircle } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import { useProgress } from '../../progress.jsx'
import { useSettings } from '../../settings.jsx'
import { play } from '../../sound.js'
import { primaryButton, secondaryButton } from '../ui.jsx'
import { FinishScreen, TopBar } from '../lesson/LessonPlayer.jsx'

const PASS = 8
const SUMMARY_WORDS = 50
const REFLECTION_WORDS = 15

// Each choice section: options and the right ones. Text: reportLab.sections.<id>.*
const SECTIONS = [
  { id: 'what', multi: false, options: ['bec', 'ransomware', 'laptop'], right: ['bec'], points: 1 },
  { id: 'affected', multi: true, options: ['lena', 'supplier', 'website', 'allStaff'], right: ['lena', 'supplier'], points: 2 },
  { id: 'cause', multi: false, options: ['phishNoMfa', 'wifi', 'printer'], right: ['phishNoMfa'], points: 1 },
  { id: 'actions', multi: true, options: ['reset', 'rule', 'block', 'bank', 'wipe', 'logs'], right: ['reset', 'rule', 'block', 'bank'], points: 2 },
  { id: 'improve', multi: true, options: ['mfa', 'training', 'callback', 'newEmail'], right: ['mfa', 'training', 'callback'], points: 2 },
]

const words = (text) => text.trim().split(/\s+/).filter(Boolean).length
const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x))

export default function ReportLab({ finish, exitTo }) {
  const { t } = useI18n()
  const navigate = useNavigate()
  const progress = useProgress()
  const { sound } = useSettings()
  const [answers, setAnswers] = useState(() => Object.fromEntries(SECTIONS.map((s) => [s.id, []])))
  const [summaryText, setSummaryText] = useState('')
  const [reflection, setReflection] = useState('')
  const [graded, setGraded] = useState(null) // [{ id, points, max }]
  const [attempts, setAttempts] = useState(0)
  const [summary, setSummary] = useState(null)

  function toggle(section, option) {
    setGraded(null)
    const current = answers[section.id]
    const next = section.multi ? (current.includes(option) ? current.filter((x) => x !== option) : [...current, option]) : [option]
    setAnswers({ ...answers, [section.id]: next })
  }

  function grade() {
    const rows = SECTIONS.map((section) => {
      const picked = answers[section.id]
      let points = 0
      if (sameSet(picked, section.right)) points = section.points
      else if (section.multi && picked.some((x) => section.right.includes(x)) && !picked.some((x) => !section.right.includes(x))) points = section.points - 1
      return { id: section.id, points, max: section.points }
    })
    rows.push({ id: 'summary', points: words(summaryText) >= SUMMARY_WORDS ? 1 : 0, max: 1 })
    rows.push({ id: 'reflection', points: words(reflection) >= REFLECTION_WORDS ? 1 : 0, max: 1 })
    const total = rows.reduce((sum, row) => sum + row.points, 0)
    play(total >= PASS ? 'complete' : 'wrong', sound)
    setGraded(rows)
    setAttempts((n) => n + 1)
  }

  const total = graded ? graded.reduce((sum, row) => sum + row.points, 0) : 0
  const passed = graded && total >= PASS

  function quit() {
    if ((!summaryText && !reflection) || window.confirm(t('lesson.quitConfirm'))) navigate(exitTo)
  }

  if (summary) {
    return <FinishScreen summary={summary} accuracy={Math.round((total / 10) * 100)} perfect={attempts === 1 && total === 10} practice={false} exitTo={exitTo} />
  }

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar percent={graded ? (total / 10) * 100 : 0} practice onQuit={quit} />
      <main id="main" className="mx-auto w-full max-w-3xl flex-1 space-y-5 px-4 pb-40 pt-6">
        <section className="rounded-3xl border-b-4 border-lab-dark bg-linear-to-br from-lab-dark to-lab p-5 text-white shadow-md print:hidden">
          <p className="text-xs font-bold uppercase tracking-widest opacity-90">{t('reportLab.title')}</p>
          <h1 className="mt-1 font-display text-xl font-black">{t('reportLab.mission')}</h1>
          <p className="mt-2 text-sm leading-relaxed">{t('reportLab.goal', { pass: PASS })}</p>
        </section>

        {SECTIONS.map((section, index) => {
          const row = graded?.find((r) => r.id === section.id)
          return (
            <fieldset key={section.id} className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-card-dark">
              <legend className="px-1 font-display font-black">
                {index + 1}. {t(`reportLab.sections.${section.id}.title`)} <span className="text-xs font-semibold text-slate-500">{t(section.multi ? 'reportLab.pickAll' : 'reportLab.pickOne')}</span>
              </legend>
              <div className="mt-2 grid gap-2">
                {section.options.map((option) => {
                  const on = answers[section.id].includes(option)
                  return (
                    <label key={option} className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 px-3 py-2 text-sm ${on ? 'border-brand bg-brand/10' : 'border-slate-200 dark:border-slate-700'}`}>
                      <input type={section.multi ? 'checkbox' : 'radio'} name={section.id} checked={on} onChange={() => toggle(section, option)} className="mt-0.5 h-4 w-4 accent-teal-500" />
                      {t(`reportLab.sections.${section.id}.options.${option}`)}
                    </label>
                  )
                })}
              </div>
              {row && <Feedback row={row} text={t(`reportLab.sections.${section.id}.feedback`)} />}
            </fieldset>
          )
        })}

        {[
          ['summary', summaryText, setSummaryText, SUMMARY_WORDS],
          ['reflection', reflection, setReflection, REFLECTION_WORDS],
        ].map(([id, value, setValue, min]) => {
          const row = graded?.find((r) => r.id === id)
          return (
            <label key={id} className="block rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-card-dark">
              <span className="font-display font-black">{t(`reportLab.${id}Title`)}</span>
              <span className="mt-0.5 block text-sm text-slate-600 dark:text-slate-400">{t(`reportLab.${id}Help`, { n: min })}</span>
              <textarea value={value} onChange={(e) => { setValue(e.target.value); setGraded(null) }} rows={id === 'summary' ? 7 : 3} className="mt-2 w-full rounded-xl border-2 border-slate-300 bg-white p-3 text-sm dark:border-slate-600 dark:bg-midnight" />
              <span className={`text-xs font-bold ${words(value) >= min ? 'text-success-dark dark:text-success' : 'text-slate-500'}`}>{t('reportLab.words', { n: words(value), min })}</span>
              {row && <Feedback row={row} text={t(`reportLab.${id}Feedback`, { n: min })} />}
            </label>
          )
        })}
      </main>

      <footer className={`fixed inset-x-0 bottom-0 border-t-2 print:hidden ${graded ? (passed ? 'border-success/40 bg-green-50 dark:bg-green-950' : 'border-alert/40 bg-red-50 dark:bg-red-950') : 'border-slate-200 bg-cloud dark:border-slate-800 dark:bg-midnight'}`} aria-live="polite">
        <div className="mx-auto flex max-w-3xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          {graded && (
            <p className={`flex items-center gap-2 font-display text-lg font-black ${passed ? 'text-success-dark dark:text-success' : 'text-alert'}`}>
              <ClipboardList className="h-5 w-5" aria-hidden="true" /> {t(passed ? 'reportLab.passed' : 'reportLab.notYet', { n: total, pass: PASS })}
            </p>
          )}
          <div className="flex gap-2 sm:ml-auto">
            {passed && (
              <button type="button" className={secondaryButton} onClick={() => window.print()}>
                <Printer className="h-4 w-4" aria-hidden="true" /> {t('reportLab.print')}
              </button>
            )}
            {passed ? (
              <button type="button" className={primaryButton} onClick={() => setSummary(progress.finishStep({ ...finish, perfect: attempts === 1 && total === 10 }))} autoFocus>
                {t('firewall.finish')}
              </button>
            ) : (
              <button type="button" className={primaryButton} onClick={grade}>
                {t('reportLab.grade')}
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  )
}

function Feedback({ row, text }) {
  const full = row.points === row.max
  return (
    <p className={`mt-2 flex items-start gap-1.5 text-sm font-semibold ${full ? 'text-success-dark dark:text-success' : 'text-alert'}`}>
      {full ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />}
      <span>
        {row.points}/{row.max} {full ? '' : `– ${text}`}
      </span>
    </p>
  )
}
