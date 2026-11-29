// /profile  stats, skill chart, badges, track certificates, demo mode and reset.
import {
  Award,
  BadgeCheck,
  BrickWall,
  CalendarCheck,
  Database,
  Fish,
  Flame,
  FlaskConical,
  Footprints,
  Gem,
  GraduationCap,
  Medal,
  Moon,
  Search,
  Sparkles,
  Star,
  Trophy,
  Zap,
} from 'lucide-react'
import { Link } from 'react-router'
import Mascot from '../components/Mascot.jsx'
import { Card, ProgressBar } from '../components/ui.jsx'
import { BADGES } from '../data/badges.js'
import { TRACKS, stepKey } from '../data/units.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { getRank, useProgress } from '../progress.jsx'

// Badge icon names (from data/badges.js) to icon components.
const BADGE_ICONS = { Footprints, Sparkles, Gem, Flame, CalendarCheck, Medal, Fish, BrickWall, Database, FlaskConical, Moon, Star, Search }

const unitSteps = (unit) => unit.steps.map((step) => stepKey(unit.id, step.id))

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

// Skill chart: one bar per unit = share of first answers that were right.
// Single series, so no legend; every bar has its name and value as text.
function SkillChart({ skills }) {
  const { t } = useI18n()
  const units = TRACKS.flatMap((track) => track.units)
  return (
    <ul className="mt-4 space-y-3">
      {units.map((unit) => {
        const skill = skills[unit.id]
        const percent = skill?.answered ? Math.round((skill.correct / skill.answered) * 100) : null
        return (
          <li key={unit.id} title={skill ? t('profile.skillTooltip', { correct: skill.correct, answered: skill.answered }) : undefined}>
            <div className="mb-1 flex items-center justify-between gap-2 text-sm">
              <span className="font-semibold">{t(`learn.units.${unit.id}.title`)}</span>
              <span className="shrink-0 tabular-nums text-slate-600 dark:text-slate-400">
                {percent === null ? t('profile.notStarted') : `${percent}%`}
              </span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700" aria-hidden="true">
              <div className="h-full rounded-full bg-brand-dark transition-all duration-700 dark:bg-brand" style={{ width: `${percent ?? 0}%` }} />
            </div>
          </li>
        )
      })}
    </ul>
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
      {/* Header with Byte in the learner's outfit */}
      <header className="flex items-center gap-4">
        <Mascot className="h-20 w-20 animate-float" mood="proud" />
        <div>
          <h1 className="font-display text-2xl font-black sm:text-3xl">{progress.name.trim() || t('nav.profile')}</h1>
          <p className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-brand/15 px-3 py-1 text-sm font-bold text-brand-dark dark:text-brand">
            <Trophy className="h-4 w-4" aria-hidden="true" /> {t(`ranks.${rank.current.id}`)}
          </p>
        </div>
      </header>

      <Card className="p-5">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat icon={Zap} value={formatNumber(progress.xp)} label={t('stats.xp')} tone="border-brand/30 bg-brand/10 text-brand-dark dark:text-brand" />
          <Stat icon={Flame} value={progress.streak} label={t('profile.bestStreak', { n: progress.bestStreak })} tone="border-xp/30 bg-xp/10 text-xp-dark dark:text-xp" />
          <Stat icon={BadgeCheck} value={progress.completed.length} label={t('profile.lessonsDone')} tone="border-success/30 bg-success/10 text-success-dark dark:text-success" />
          <Stat icon={Sparkles} value={progress.perfectCount} label={t('profile.perfectLessons')} tone="border-lab/30 bg-lab/10 text-lab dark:text-violet-300" />
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="font-display text-lg font-black">{t('profile.skillsTitle')}</h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">{t('profile.skillsText')}</p>
        <SkillChart skills={progress.skills} />
      </Card>

      <Card className="p-5">
        <h2 className="font-display text-lg font-black">
          {t('profile.badgesTitle')}{' '}
          <span className="text-sm font-semibold text-slate-500">
            {BADGES.filter((badge) => badge.earned(progress)).length}/{BADGES.length}
          </span>
        </h2>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {BADGES.map(({ id, icon, earned }) => {
            const has = earned(progress)
            const Icon = BADGE_ICONS[icon] ?? Award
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
                  {earned ? (
                    <Link to={`/certificate/${track.id}`} className="shrink-0 text-brand-dark underline dark:text-brand">
                      {t('profile.viewCertificate')}
                    </Link>
                  ) : (
                    <span className="shrink-0 text-slate-500 dark:text-slate-400">{t('profile.certificateProgress', { done, total: keys.length })}</span>
                  )}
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
        <button
          type="button"
          onClick={reset}
          className="btn-3d inline-flex items-center justify-center rounded-2xl border-alert/50 bg-white px-5 py-3 font-display text-sm font-extrabold uppercase tracking-wider text-alert dark:bg-card-dark"
        >
          {t('profile.reset')}
        </button>
      </div>
    </div>
  )
}
