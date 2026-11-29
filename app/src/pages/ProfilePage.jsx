// /profile  stats, badges, track certificates and "reset progress".
import { Award, BadgeCheck, Flame, Footprints, GraduationCap, Medal, Sparkles, Star, Zap } from 'lucide-react'
import { Card, PageHeader, ProgressBar } from '../components/ui.jsx'
import { TRACKS, stepKey } from '../data/units.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { getRank, useProgress } from '../progress.jsx'

const unitSteps = (unit) => unit.steps.map((step) => stepKey(unit.id, step.id))

// Each badge has a test that says whether it is earned.
const BADGES = [
  { id: 'firstLesson', icon: Footprints, earned: (p) => p.completed.length >= 1 },
  { id: 'perfect', icon: Sparkles, earned: (p) => p.perfectCount >= 1 },
  { id: 'streak3', icon: Flame, earned: (p) => p.streak >= 3 },
  { id: 'unitDone', icon: Medal, earned: (p) => TRACKS.some((track) => track.units.some((unit) => unitSteps(unit).every((key) => p.completed.includes(key)))) },
  { id: 'scout', icon: Star, earned: (p) => p.xp >= 500 },
]

function Stat({ icon: Icon, value, label, tone }) {
  return (
    <div className={`flex items-center gap-3 rounded-xl border p-3 ${tone}`}>
      <Icon className="h-6 w-6 shrink-0" aria-hidden="true" />
      <div>
        <p className="font-display text-xl font-black leading-none">{value}</p>
        <p className="mt-0.5 text-xs font-semibold text-slate-600 dark:text-slate-400">{label}</p>
      </div>
    </div>
  )
}

export default function ProfilePage() {
  const { t, formatNumber } = useI18n()
  const progress = useProgress()
  const rank = getRank(progress.xp)

  function reset() {
    if (window.confirm(t('profile.resetConfirm'))) progress.resetProgress()
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader icon={Award} title={t('nav.profile')} intro={t('profile.intro')} />

      <Card className="p-5">
        <p className="text-sm font-bold">
          {t('rail.rank')}: <span className="text-brand-dark dark:text-brand">{t(`ranks.${rank.current.id}`)}</span>
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat icon={Zap} value={formatNumber(progress.xp)} label={t('stats.xp')} tone="border-brand/30 bg-brand/10 text-brand-dark dark:text-brand" />
          <Stat icon={Flame} value={progress.streak} label={t('stats.streak')} tone="border-xp/30 bg-xp/10 text-xp-dark dark:text-xp" />
          <Stat icon={BadgeCheck} value={progress.completed.length} label={t('profile.lessonsDone')} tone="border-success/30 bg-success/10 text-success-dark dark:text-success" />
          <Stat icon={Sparkles} value={progress.perfectCount} label={t('profile.perfectLessons')} tone="border-lab/30 bg-lab/10 text-lab dark:text-violet-300" />
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="font-display text-lg font-black">{t('profile.badgesTitle')}</h2>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {BADGES.map(({ id, icon: Icon, earned }) => {
            const has = earned(progress)
            return (
              <li
                key={id}
                className={`flex flex-col items-center rounded-2xl border-2 p-3 text-center ${
                  has ? 'border-xp bg-xp/10' : 'border-dashed border-slate-300 opacity-60 grayscale dark:border-slate-700'
                }`}
              >
                <Icon className={`h-8 w-8 ${has ? 'text-xp-dark dark:text-xp' : 'text-slate-400'}`} aria-hidden="true" />
                <p className="mt-2 font-display text-sm font-black">{t(`profile.badges.${id}.title`)}</p>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">{t(`profile.badges.${id}.text`)}</p>
                <span className="sr-only">{has ? t('learn.status.done') : t('learn.status.locked')}</span>
              </li>
            )
          })}
        </ul>
      </Card>

      <Card className="p-5">
        <h2 className="font-display text-lg font-black">{t('profile.certificatesTitle')}</h2>
        <ul className="mt-4 space-y-4">
          {TRACKS.map((track) => {
            const keys = track.units.flatMap(unitSteps)
            const done = keys.filter((key) => progress.completed.includes(key)).length
            const earned = done === keys.length
            return (
              <li key={track.id}>
                <div className="mb-1.5 flex items-center justify-between gap-2 text-sm font-bold">
                  <span className="flex items-center gap-2">
                    <GraduationCap className={`h-5 w-5 ${earned ? 'text-xp' : 'text-slate-400'}`} aria-hidden="true" />
                    {t(`learn.tracks.${track.id}.title`)}
                  </span>
                  <span className="shrink-0 text-slate-500 dark:text-slate-400">
                    {earned ? t('profile.certificateEarned') : t('profile.certificateProgress', { done, total: keys.length })}
                  </span>
                </div>
                <ProgressBar percent={(done / keys.length) * 100} colorClass="bg-linear-to-r from-brand to-success" label={t(`learn.tracks.${track.id}.title`)} />
              </li>
            )
          })}
        </ul>
      </Card>

      {/* Hidden switch for testing and presentations */}
      <details className="rounded-2xl border border-dashed border-slate-300 p-4 dark:border-slate-700">
        <summary className="cursor-pointer text-sm font-bold text-slate-500 dark:text-slate-400">{t('profile.demo.section')}</summary>
        <label className="mt-3 flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            className="mt-1 h-5 w-5 accent-teal-500"
            checked={progress.unlockAll}
            onChange={(event) => progress.setUnlockAll(event.target.checked)}
          />
          <span>
            <span className="font-bold">{t('profile.demo.toggle')}</span>
            <span className="mt-0.5 block text-sm text-slate-600 dark:text-slate-400">{t('profile.demo.text')}</span>
          </span>
        </label>
      </details>

      <div className="space-y-3 pb-4">
        <p className="text-sm text-slate-500 dark:text-slate-400">{t('profile.localNote')}</p>
        <button type="button" onClick={reset} className="btn-3d inline-flex items-center justify-center rounded-2xl border-alert/50 bg-white px-5 py-3 font-display text-sm font-extrabold uppercase tracking-wider text-alert dark:bg-card-dark">
          {t('profile.reset')}
        </button>
      </div>
    </div>
  )
}
