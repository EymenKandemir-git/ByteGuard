// The Cloud misconfiguration lab: a simulated cloud console with tabs for
// storage, users, access keys and security settings. Objectives tick off by
// themselves; changes that would break the company show a warning.
import { AlertTriangle, CheckCircle2, Circle, Cloud, Globe, KeyRound, Lock, Settings2, ShieldCheck, Users } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { OBJECTIVES, ROLES, breakages, newCloud } from '../../data/cloudLab.js'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import { useProgress } from '../../progress.jsx'
import { useSettings } from '../../settings.jsx'
import { play } from '../../sound.js'
import { primaryButton } from '../ui.jsx'
import { FinishScreen, TopBar } from '../lesson/LessonPlayer.jsx'

const TABS = [
  { id: 'storage', icon: Cloud },
  { id: 'users', icon: Users },
  { id: 'keys', icon: KeyRound },
  { id: 'security', icon: Settings2 },
]

// An on/off switch.
function Switch({ on, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition ${on ? 'bg-brand' : 'bg-slate-300 dark:bg-slate-600'}`}
    >
      <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? 'left-6' : 'left-1'}`} />
    </button>
  )
}

const row = 'flex flex-wrap items-center gap-3 border-t border-slate-200 py-3 first:border-t-0 dark:border-slate-700'

export default function CloudLab({ finish, exitTo }) {
  const { t } = useI18n()
  const navigate = useNavigate()
  const progress = useProgress()
  const { sound } = useSettings()

  const [cloud, setCloud] = useState(newCloud)
  // Challenge mode: the explanations are hidden, only the objectives stay.
  const help = (key) => (finish.challenge ? null : t(key))
  const [tab, setTab] = useState('storage')
  const [mistakes, setMistakes] = useState(0)
  const [changed, setChanged] = useState(false)
  const [summary, setSummary] = useState(null)

  const done = OBJECTIVES.map((objective) => objective.done(cloud))
  const problems = breakages(cloud)
  const allDone = done.every(Boolean) && problems.length === 0

  // Applies a change, plays a sound, and counts it as a mistake if it broke something new.
  function change(next) {
    const before = breakages(cloud).length
    const after = breakages(next).length
    const doneBefore = OBJECTIVES.filter((o) => o.done(cloud)).length
    const doneAfter = OBJECTIVES.filter((o) => o.done(next)).length
    if (after > before) {
      play('wrong', sound)
      setMistakes((n) => n + 1)
    } else if (doneAfter > doneBefore) {
      play('correct', sound)
    }
    setCloud(next)
    setChanged(true)
  }

  const setBucket = (id, isPublic) => change({ ...cloud, buckets: cloud.buckets.map((b) => (b.id === id ? { ...b, public: isPublic } : b)) })
  const setRole = (id, role) => change({ ...cloud, users: cloud.users.map((u) => (u.id === id ? { ...u, role } : u)) })
  const setKey = (id, active) => change({ ...cloud, keys: cloud.keys.map((k) => (k.id === id ? { ...k, active } : k)) })

  function quit() {
    if (!changed || window.confirm(t('lesson.quitConfirm'))) navigate(exitTo)
  }

  if (summary) {
    return <FinishScreen summary={summary} accuracy={Math.round((OBJECTIVES.length / (OBJECTIVES.length + mistakes)) * 100)} perfect={mistakes === 0} practice={false} exitTo={exitTo} />
  }

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar percent={(done.filter(Boolean).length / OBJECTIVES.length) * 100} practice onQuit={quit} />

      <main id="main" className="mx-auto grid w-full max-w-5xl flex-1 gap-5 px-4 pb-32 pt-6 lg:grid-cols-[18rem_1fr]">
        <div className="space-y-4">
          <section className="rounded-3xl border-b-4 border-lab-dark bg-linear-to-br from-lab-dark to-lab p-5 text-white shadow-md">
            <p className="text-xs font-bold uppercase tracking-widest opacity-90">{t('cloudLab.title')}</p>
            <h1 className="mt-1 font-display text-xl font-black">{t('cloudLab.mission')}</h1>
            <p className="mt-2 text-sm leading-relaxed">{t('cloudLab.goal')}</p>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-card-dark">
            <h2 className="font-display font-black">{t('terminal.objectives')}</h2>
            <ul className="mt-3 space-y-2">
              {OBJECTIVES.map((objective, i) => (
                <li key={objective.id} className={`flex items-start gap-2 text-sm ${done[i] ? 'text-success-dark dark:text-success' : ''}`}>
                  {done[i] ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> : <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />}
                  <span>
                    {t(`cloudLab.objectives.${objective.id}`)}
                    <span className="sr-only"> ({done[i] ? t('learn.status.done') : t('learn.status.current')})</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* Things that are broken right now */}
          {problems.length > 0 && (
            <section className="animate-shake rounded-2xl border-2 border-alert/50 bg-alert/10 p-4" role="alert">
              {problems.map((id) => (
                <p key={id} className="flex items-start gap-2 text-sm font-semibold text-alert">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {t(`cloudLab.broken.${id.startsWith('role-') ? 'role' : id}`, { user: id.slice(5) })}
                </p>
              ))}
            </section>
          )}

          <p className="flex items-start gap-2 rounded-xl bg-xp/15 px-3 py-2 text-xs font-semibold text-xp-dark dark:text-xp">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {t('cloudLab.rules')}
          </p>
        </div>

        {/* The console */}
        <section className="overflow-hidden rounded-2xl border-2 border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-card-dark" aria-label={t('cloudLab.console')}>
          <div className="flex items-center gap-2 bg-slate-800 px-4 py-2 text-sm font-bold text-white">
            <Cloud className="h-5 w-5 text-brand" aria-hidden="true" /> {t('cloudLab.console')}
          </div>
          <div className="flex gap-1 overflow-x-auto border-b border-slate-200 p-2 dark:border-slate-700" role="tablist">
            {TABS.map(({ id, icon: Icon }) => (
              <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-bold ${tab === id ? 'bg-brand/15 text-brand-dark dark:text-brand' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'}`}>
                <Icon className="h-4 w-4" aria-hidden="true" /> {t(`cloudLab.tabs.${id}`)}
              </button>
            ))}
          </div>

          <div className="p-4" role="tabpanel">
            {tab === 'storage' && (
              <>
                <p className="text-sm text-slate-600 dark:text-slate-400">{help('cloudLab.storageHelp')}</p>
                {cloud.buckets.map((bucket) => (
                  <div key={bucket.id} className={row}>
                    {bucket.public ? <Globe className="h-5 w-5 shrink-0 text-alert" aria-hidden="true" /> : <Lock className="h-5 w-5 shrink-0 text-success" aria-hidden="true" />}
                    <div className="min-w-0 flex-1">
                      <p className="font-mono font-bold">{bucket.id}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{bucket.files}</p>
                    </div>
                    <span className={`text-xs font-black uppercase ${bucket.public ? 'text-alert' : 'text-success-dark dark:text-success'}`}>{t(bucket.public ? 'cloudLab.public' : 'cloudLab.private')}</span>
                    <Switch on={bucket.public} onChange={(on) => setBucket(bucket.id, on)} label={t('cloudLab.publicSwitch', { name: bucket.id })} />
                  </div>
                ))}
              </>
            )}

            {tab === 'users' && (
              <>
                <p className="text-sm text-slate-600 dark:text-slate-400">{help('cloudLab.usersHelp')}</p>
                {cloud.users.map((user) => (
                  <div key={user.id} className={row}>
                    <div className="min-w-0 flex-1">
                      <p className="font-mono font-bold">{user.id}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{t(`cloudLab.jobs.${user.job}`)}</p>
                    </div>
                    <label className="sr-only" htmlFor={`role-${user.id}`}>{t('cloudLab.roleFor', { name: user.id })}</label>
                    <select id={`role-${user.id}`} value={user.role} onChange={(e) => setRole(user.id, e.target.value)} className="rounded-lg border-2 border-slate-300 bg-white px-2 py-1.5 text-sm font-semibold dark:border-slate-600 dark:bg-midnight">
                      {ROLES.map((role) => (
                        <option key={role} value={role}>{t(`cloudLab.roles.${role}`)}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </>
            )}

            {tab === 'keys' && (
              <>
                <p className="text-sm text-slate-600 dark:text-slate-400">{help('cloudLab.keysHelp')}</p>
                {cloud.keys.map((key) => (
                  <div key={key.id} className={row}>
                    <div className="min-w-0 flex-1">
                      <p className="font-mono font-bold">{key.id}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{t('cloudLab.keyInfo', { owner: key.owner, age: key.age, last: t(`cloudLab.lastUsed.${key.lastUsed}`) })}</p>
                    </div>
                    <span className={`text-xs font-black uppercase ${key.active ? 'text-brand-dark dark:text-brand' : 'text-slate-500'}`}>{t(key.active ? 'cloudLab.active' : 'cloudLab.inactive')}</span>
                    <Switch on={key.active} onChange={(on) => setKey(key.id, on)} label={t('cloudLab.keySwitch', { name: key.id })} />
                  </div>
                ))}
              </>
            )}

            {tab === 'security' && (
              <>
                <div className={row}>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{t('cloudLab.mfa')}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{help('cloudLab.mfaHelp')}</p>
                  </div>
                  <Switch on={cloud.rootMfa} onChange={(on) => change({ ...cloud, rootMfa: on })} label={t('cloudLab.mfa')} />
                </div>
                <div className={row}>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{t('cloudLab.logging')}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{help('cloudLab.loggingHelp')}</p>
                  </div>
                  <Switch on={cloud.auditLog} onChange={(on) => change({ ...cloud, auditLog: on })} label={t('cloudLab.logging')} />
                </div>
              </>
            )}
          </div>
        </section>
      </main>

      {allDone && (
        <footer className="fixed inset-x-0 bottom-0 animate-slide-up border-t-2 border-success/40 bg-green-50 dark:bg-green-950" aria-live="polite">
          <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-success-dark dark:text-success">
              <p className="font-display text-lg font-black">{t('cloudLab.doneTitle')}</p>
              <p className="text-sm text-slate-700 dark:text-slate-300">{t('cloudLab.doneText')}</p>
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
