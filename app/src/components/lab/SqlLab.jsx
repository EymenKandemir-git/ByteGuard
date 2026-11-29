// The SQL injection lab: the learner types into a pretend login form, sees the
// SQL query that the weak app builds from it, breaks the login, then fixes it
// with a parameterized query. Everything runs inside this page.
import { Database, Lightbulb, LogIn, ShieldCheck, TriangleAlert, UserCheck, XCircle } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { DEMO_LOGIN, MISSIONS, queryParts, runLogin } from '../../data/sqlLab.js'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import { useProgress } from '../../progress.jsx'
import { primaryButton } from '../ui.jsx'
import { FinishScreen, TopBar } from '../lesson/LessonPlayer.jsx'

const inputClass =
  'w-full rounded-xl border-2 border-slate-300 bg-white px-3 py-2.5 font-mono text-sm outline-none focus:border-brand dark:border-slate-600 dark:bg-midnight'

function Box({ title, icon: Icon, children }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-card-dark">
      <h2 className="flex items-center gap-2 font-display text-lg font-black">
        {Icon && <Icon className="h-5 w-5 text-lab dark:text-violet-300" aria-hidden="true" />}
        {title}
      </h2>
      <div className="mt-3">{children}</div>
    </section>
  )
}

// The query, with the learner's input highlighted.
function QueryView({ username, password, safe }) {
  const { t } = useI18n()
  return (
    <div>
      <pre className="overflow-x-auto whitespace-pre-wrap break-all rounded-xl bg-midnight p-3 font-mono text-sm leading-relaxed text-slate-100">
        {queryParts(username, password, safe).map((part, i) =>
          part.input ? (
            <mark key={i} className="rounded bg-xp/30 px-0.5 text-xp">
              {part.text}
            </mark>
          ) : (
            <span key={i}>{part.text}</span>
          ),
        )}
      </pre>
      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
        {safe ? t('sqlLab.safeNote', { username, password }) : t('sqlLab.weakNote')}
      </p>
    </div>
  )
}

function ResultView({ attempt }) {
  const { t } = useI18n()
  const { result } = attempt
  if (result.error) {
    return (
      <p className="flex items-start gap-2 rounded-xl bg-alert/10 px-3 py-2 font-mono text-sm text-alert">
        <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        {t(`sqlLab.errors.${result.error.code}`, { near: result.error.near })}
      </p>
    )
  }
  if (result.rows.length === 0) {
    return (
      <p className="flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 text-sm font-bold dark:bg-slate-800">
        <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" /> {t('sqlLab.loginFailed')}
      </p>
    )
  }
  const user = result.rows[0]
  return (
    <div className="rounded-xl bg-success/10 px-3 py-2 text-sm">
      <p className="flex items-center gap-2 font-bold text-success-dark dark:text-success">
        <UserCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
        {t('sqlLab.loggedIn', { user: user.username, role: user.role })}
      </p>
      <p className="mt-1 text-slate-600 dark:text-slate-400">{t('sqlLab.rowsReturned', { n: result.rows.length })}</p>
    </div>
  )
}

// finish: { key, type } passed to progress.finishStep at the end.
export default function SqlLab({ finish, exitTo }) {
  const { t } = useI18n()
  const navigate = useNavigate()
  const progress = useProgress()

  const [missionIndex, setMissionIndex] = useState(0)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [safe, setSafe] = useState(false)
  const [attempt, setAttempt] = useState(null) // the last login try
  const [passed, setPassed] = useState(false)
  const [hintsUsed, setHintsUsed] = useState([])
  const [showHint, setShowHint] = useState(false)
  const [summary, setSummary] = useState(null)

  const mission = MISSIONS[missionIndex]

  function logIn(event) {
    event.preventDefault()
    const result = runLogin(username, password, safe)
    setAttempt({ result })
    if (mission.done({ username, password, safe, result })) setPassed(true)
  }

  function openHint() {
    setShowHint(!showHint)
    if (!hintsUsed.includes(mission.id)) setHintsUsed([...hintsUsed, mission.id])
  }

  function nextMission() {
    if (missionIndex + 1 >= MISSIONS.length) {
      setSummary(progress.finishStep({ ...finish, perfect: hintsUsed.length === 0 }))
      return
    }
    setMissionIndex(missionIndex + 1)
    setPassed(false)
    setAttempt(null)
    setShowHint(false)
  }

  function quit() {
    if (missionIndex === 0 || window.confirm(t('lesson.quitConfirm'))) navigate(exitTo)
  }

  if (summary) {
    const accuracy = Math.round(((MISSIONS.length - hintsUsed.length) / MISSIONS.length) * 100)
    return <FinishScreen summary={summary} accuracy={accuracy} perfect={hintsUsed.length === 0} practice={false} exitTo={exitTo} />
  }

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar percent={((missionIndex + (passed ? 1 : 0)) / MISSIONS.length) * 100} practice onQuit={quit} />

      <main id="main" className="mx-auto w-full max-w-3xl flex-1 space-y-5 px-4 pb-48 pt-6">
        {/* The mission */}
        <section className="rounded-3xl border-b-4 border-lab-dark bg-linear-to-br from-lab-dark to-lab p-5 text-white shadow-md">
          <p className="text-xs font-bold uppercase tracking-widest opacity-90">
            {t('sqlLab.title')} • {t('firewall.missionLabel', { n: missionIndex + 1, total: MISSIONS.length })}
          </p>
          <h1 className="mt-1 font-display text-2xl font-black">{t(`sqlLab.missions.${mission.id}.title`)}</h1>
          <p className="mt-2 leading-relaxed">{t(`sqlLab.missions.${mission.id}.goal`, DEMO_LOGIN)}</p>
          {!finish.challenge && (<>
          <button
            type="button"
            onClick={openHint}
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 text-sm font-bold hover:bg-white/25"
            aria-expanded={showHint}
          >
            <Lightbulb className="h-4 w-4" aria-hidden="true" /> {t('firewall.hintButton')}
          </button>
          {showHint && <p className="mt-2 rounded-xl bg-black/20 px-3 py-2 text-sm">{t(`sqlLab.missions.${mission.id}.hint`, DEMO_LOGIN)}</p>}
          </>)}
        </section>

        <p className="flex items-start gap-2 rounded-xl bg-xp/15 px-4 py-2 text-sm font-semibold text-xp-dark dark:text-xp">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {t('sqlLab.ethics')}
        </p>

        {/* The fix switch (last mission only) */}
        {mission.safeSwitch && (
          <Box title={t('sqlLab.codeTitle')} icon={ShieldCheck}>
            <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label={t('sqlLab.codeTitle')}>
              {[false, true].map((option) => (
                <button
                  key={String(option)}
                  type="button"
                  role="radio"
                  aria-checked={safe === option}
                  onClick={() => {
                    setSafe(option)
                    setAttempt(null)
                  }}
                  className={`btn-3d rounded-xl border-2 px-3 py-3 text-left text-sm font-bold ${
                    safe === option
                      ? option
                        ? 'border-success bg-success/10 text-success-dark dark:text-success'
                        : 'border-alert bg-alert/10 text-alert'
                      : 'border-slate-300 bg-white dark:border-slate-700 dark:bg-card-dark'
                  }`}
                >
                  {t(option ? 'sqlLab.safeMode' : 'sqlLab.weakMode')}
                </button>
              ))}
            </div>
          </Box>
        )}

        {/* The pretend website */}
        <Box title={t('sqlLab.appTitle')} icon={LogIn}>
          <form onSubmit={logIn} className="space-y-3">
            <label className="block">
              <span className="text-sm font-bold">{t('sqlLab.username')}</span>
              <input className={`${inputClass} mt-1`} value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="off" spellCheck={false} />
            </label>
            <label className="block">
              <span className="text-sm font-bold">{t('sqlLab.password')}</span>
              {/* Shown as plain text on purpose, so the learner can see what is sent */}
              <input className={`${inputClass} mt-1`} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="off" spellCheck={false} />
            </label>
            <button type="submit" className={primaryButton}>
              <LogIn className="h-4 w-4" aria-hidden="true" /> {t('sqlLab.logIn')}
            </button>
          </form>
          {attempt && (
            <div className="mt-3" aria-live="polite">
              <ResultView attempt={attempt} />
            </div>
          )}
        </Box>

        {/* What the server sends to the database */}
        <Box title={t('sqlLab.queryTitle')} icon={Database}>
          <QueryView username={username} password={password} safe={safe} />
        </Box>
      </main>

      {passed && (
        <footer className="fixed inset-x-0 bottom-0 border-t-2 border-success/40 bg-green-50 dark:bg-green-950" aria-live="polite">
          <div className="mx-auto flex max-w-3xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-success-dark dark:text-success">
              <p className="font-display text-lg font-black">{t('sqlLab.missionDone')}</p>
              <p className="text-sm text-slate-700 dark:text-slate-300">{t(`sqlLab.missions.${mission.id}.lesson`)}</p>
            </div>
            <div className="sm:w-56 sm:shrink-0">
              <button type="button" className={`${primaryButton} w-full`} onClick={nextMission} autoFocus>
                {missionIndex + 1 >= MISSIONS.length ? t('firewall.finish') : t('firewall.next')}
              </button>
            </div>
          </div>
        </footer>
      )}
    </div>
  )
}
