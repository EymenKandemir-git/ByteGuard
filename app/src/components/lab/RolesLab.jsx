// The IAM mini-project (curriculum Unit 10): design roles for a ten-person
// company. Everyone starts as an administrator (a common bad default); the
// learner gives each person the smallest role that still covers their job.
import { AlertTriangle, CheckCircle2, ShieldCheck, Users } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import { useProgress } from '../../progress.jsx'
import { useSettings } from '../../settings.jsx'
import { play } from '../../sound.js'
import { primaryButton } from '../ui.jsx'
import { FinishScreen, TopBar } from '../lesson/LessonPlayer.jsx'

const RESOURCES = ['email', 'customers', 'accounting', 'payroll', 'website', 'servers']
const ROLES = {
  admin: RESOURCES,
  finance: ['email', 'accounting'],
  hr: ['email', 'payroll'],
  sales: ['email', 'customers'],
  web: ['email', 'website'],
  staff: ['email'],
}
// Each person and what their job really needs. Text: rolesLab.people.<id>
const PEOPLE = [
  { id: 'sam', needs: RESOURCES },
  { id: 'lea', needs: ['email', 'accounting'] },
  { id: 'omar', needs: ['email', 'payroll'] },
  { id: 'ines', needs: ['email', 'customers'] },
  { id: 'tom', needs: ['email', 'customers'] },
  { id: 'yara', needs: ['email', 'website'] },
  { id: 'ben', needs: ['email'] },
  { id: 'mia', needs: ['email', 'customers'] },
  { id: 'leo', needs: ['email'] },
  { id: 'nora', needs: ['email', 'accounting'] },
]

// 'ok' | 'missing' (can't do the job) | 'tooMuch' (more access than needed)
function check(person, role) {
  const access = ROLES[role]
  if (!person.needs.every((need) => access.includes(need))) return 'missing'
  if (access.length > person.needs.length) return 'tooMuch'
  return 'ok'
}

export default function RolesLab({ finish, exitTo }) {
  const { t } = useI18n()
  const navigate = useNavigate()
  const progress = useProgress()
  const { sound } = useSettings()
  const [roles, setRoles] = useState(() => Object.fromEntries(PEOPLE.map((person) => [person.id, 'admin'])))
  const [touched, setTouched] = useState(false)
  const [mistakes, setMistakes] = useState(0)
  const [summary, setSummary] = useState(null)

  const results = PEOPLE.map((person) => check(person, roles[person.id]))
  const okCount = results.filter((r) => r === 'ok').length
  const admins = Object.values(roles).filter((role) => role === 'admin').length
  const allDone = okCount === PEOPLE.length

  function setRole(person, role) {
    setTouched(true)
    const result = check(person, role)
    if (result === 'missing' || (finish.challenge && result === 'tooMuch')) {
      play('wrong', sound)
      setMistakes((n) => n + 1)
    } else if (result === 'ok') {
      play('correct', sound)
    }
    setRoles({ ...roles, [person.id]: role })
  }

  function quit() {
    if (!touched || window.confirm(t('lesson.quitConfirm'))) navigate(exitTo)
  }

  if (summary) {
    return <FinishScreen summary={summary} accuracy={Math.round((PEOPLE.length / (PEOPLE.length + mistakes)) * 100)} perfect={mistakes === 0} practice={false} exitTo={exitTo} />
  }

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar percent={(okCount / PEOPLE.length) * 100} practice onQuit={quit} />
      <main id="main" className="mx-auto grid w-full max-w-6xl flex-1 gap-5 px-4 pb-32 pt-6 lg:grid-cols-[20rem_1fr]">
        <div className="space-y-4">
          <section className="rounded-2xl border-b-4 border-lab-dark bg-linear-to-br from-lab-dark to-lab p-5 text-white shadow-md">
            <p className="text-xs font-bold font-mono opacity-90">{t('rolesLab.title')}</p>
            <h1 className="mt-1 font-display text-xl font-extrabold">{t('rolesLab.mission')}</h1>
            <p className="mt-2 text-sm leading-relaxed">{t('rolesLab.goal')}</p>
          </section>
          {/* The roles and what each one can open */}
          <section className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-line dark:bg-card-dark">
            <h2 className="font-display font-extrabold">{t('rolesLab.rolesTitle')}</h2>
            <ul className="mt-2 space-y-1.5 text-sm">
              {Object.entries(ROLES).map(([role, access]) => (
                <li key={role}>
                  <span className="font-bold">{t(`rolesLab.roles.${role}`)}:</span> {access.map((r) => t(`rolesLab.resources.${r}`)).join(', ')}
                </li>
              ))}
            </ul>
          </section>
          <p className={`rounded-xl px-3 py-2 text-sm font-bold ${admins > 1 ? 'bg-alert/10 text-alert' : 'bg-success/10 text-success-dark dark:text-success'}`} role="status">
            {t('rolesLab.adminCount', { n: admins })}
          </p>
          <p className="flex items-start gap-2 rounded-xl bg-xp/15 px-3 py-2 text-xs font-semibold text-xp-dark dark:text-xp">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {t('rolesLab.rules')}
          </p>
        </div>

        <section className="rounded-2xl border-[1.5px] border-slate-200 bg-white dark:border-line dark:bg-card-dark" aria-label={t('rolesLab.people')}>
          <h2 className="flex items-center gap-2 border-b border-slate-200 px-4 py-3 font-display font-extrabold dark:border-line">
            <Users className="h-5 w-5 text-brand" aria-hidden="true" /> {t('rolesLab.people')} ({okCount}/{PEOPLE.length})
          </h2>
          <ul className="divide-y divide-line">
            {PEOPLE.map((person, i) => {
              const result = results[i]
              return (
                <li key={person.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  {result === 'ok' ? <CheckCircle2 className="h-5 w-5 shrink-0 text-success" aria-hidden="true" /> : <AlertTriangle className={`h-5 w-5 shrink-0 ${result === 'missing' ? 'text-alert' : 'text-xp'}`} aria-hidden="true" />}
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{t(`rolesLab.people_.${person.id}.name`)}</p>
                    <p className="text-xs text-muted">{t(`rolesLab.people_.${person.id}.job`)}</p>
                    {result !== 'ok' && !finish.challenge && <p className={`text-xs font-semibold ${result === 'missing' ? 'text-alert' : 'text-xp-dark dark:text-xp'}`}>{t(`rolesLab.result.${result}`)}</p>}
                  </div>
                  <label className="sr-only" htmlFor={`role-${person.id}`}>{t('rolesLab.roleFor', { name: t(`rolesLab.people_.${person.id}.name`) })}</label>
                  <select id={`role-${person.id}`} value={roles[person.id]} onChange={(e) => setRole(person, e.target.value)} className="rounded-lg border-[1.5px] border-slate-300 bg-white px-2 py-1.5 text-sm font-semibold dark:border-line-strong dark:bg-midnight">
                    {Object.keys(ROLES).map((role) => (
                      <option key={role} value={role}>{t(`rolesLab.roles.${role}`)}</option>
                    ))}
                  </select>
                </li>
              )
            })}
          </ul>
        </section>
      </main>
      {allDone && (
        <footer className="fixed inset-x-0 bottom-0 animate-slide-up border-t-[1.5px] border-success/40 bg-green-50 dark:bg-green-950" aria-live="polite">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-success-dark dark:text-success">
              <p className="font-display text-lg font-extrabold">{t('rolesLab.doneTitle')}</p>
              <p className="text-sm text-slate-700 dark:text-slate-300">{t('rolesLab.doneText')}</p>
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
