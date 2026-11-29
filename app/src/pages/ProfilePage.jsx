// /profile  stats, skill chart, badges, track certificates, demo mode and reset.
import { Part } from '../admin/Part.jsx'
import {
  Award,
  BadgeCheck,
  BrickWall,
  CalendarCheck,
  ClipboardCheck,
  Crown,
  Database,
  Fish,
  Flag,
  Flame,
  FlaskConical,
  Footprints,
  Gem,
  Gift,
  GraduationCap,
  KeyRound,
  Medal,
  Moon,
  Puzzle,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  Trophy,
  Zap,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import Mascot from '../components/Mascot.jsx'
import { APP_NAME } from '../config.js'
import { makeShareCard, shareOrDownload } from '../shareCard.js'
import { Card, ProgressBar } from '../components/ui.jsx'
import { BADGES } from '../data/badges.js'
import { TRACKS, stepKey } from '../data/units.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { MASTERED, SCORE_WEIGHTS, securityScore, unitMastery } from '../insights.js'
import { dayKey, getRank, useProgress } from '../progress.jsx'

// Badge icon names (from data/badges.js) to icon components.
const BADGE_ICONS = { Footprints, Sparkles, Gem, Flame, CalendarCheck, Medal, Fish, BrickWall, Database, FlaskConical, Moon, Star, Search, Flag, Crown, ClipboardCheck, Puzzle, TrendingUp, Gift, KeyRound }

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

// The last 35 days as a calendar grid. A flame = XP earned that day.
function ActivityCalendar({ history }) {
  const { t, language } = useI18n()
  const [today] = useState(() => new Date()) // read once, so drawing stays pure
  const days = Array.from({ length: 35 }, (_, i) => {
    const date = new Date(today)
    date.setDate(today.getDate() - (34 - i))
    return date
  })
  return (
    <ol className="mt-4 grid grid-cols-7 gap-1.5">
      {days.map((date) => {
        const key = dayKey(date)
        const xp = history[key] ?? 0
        const isToday = key === dayKey(today)
        const when = date.toLocaleDateString(language, { day: 'numeric', month: 'short' })
        const label = `${when}: ${xp > 0 ? t('profile.xpThatDay', { n: xp }) : t('profile.noActivity')}`
        return (
          <li
            key={key}
            title={label}
            aria-label={label}
            className={`flex aspect-square items-center justify-center rounded-lg text-xs font-bold ${
              xp > 0 ? 'bg-xp text-white' : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500'
            } ${isToday ? 'ring-2 ring-brand ring-offset-2 ring-offset-white dark:ring-offset-card-dark' : ''}`}
          >
            {xp > 0 ? <Flame className="h-4 w-4" fill="currentColor" aria-hidden="true" /> : date.getDate()}
          </li>
        )
      })}
    </ol>
  )
}

// XP per day for the last 7 days. One series: one colour, values on the bars, no legend.
function WeekChart({ history }) {
  const { t, language } = useI18n()
  const [today] = useState(() => new Date())
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(today)
    date.setDate(date.getDate() - (6 - i))
    return { date, xp: history[dayKey(date)] ?? 0 }
  })
  const max = Math.max(50, ...days.map((day) => day.xp))
  return (
    <div className="mt-4 flex h-40 items-end gap-2" role="img" aria-label={days.map((d) => `${d.date.toLocaleDateString(language, { weekday: 'long' })} ${d.xp} XP`).join(', ')}>
      {days.map(({ date, xp }) => (
        <div key={dayKey(date)} className="flex h-full flex-1 flex-col items-center justify-end gap-1" title={t('profile.xpThatDay', { n: xp })}>
          <span className="text-xs font-bold tabular-nums text-slate-600 dark:text-slate-400">{xp > 0 ? xp : ''}</span>
          {/* The bar area: bars grow from the bottom, 100% = the best day */}
          <div className="flex w-full flex-1 items-end justify-center">
            <div className="w-full max-w-10 rounded-t bg-brand-dark transition-all duration-700 dark:bg-brand" style={{ height: `${(xp / max) * 100}%`, minHeight: xp > 0 ? 4 : 0 }} />
          </div>
          <span className="text-xs text-slate-500">{date.toLocaleDateString(language, { weekday: 'short' })}</span>
        </div>
      ))}
    </div>
  )
}

// Skill chart: one bar per unit = share of first answers that were right.
// Single series, so no legend; every bar has its name and value as text.
function SkillChart({ progress }) {
  const { t } = useI18n()
  const { skills } = progress
  const units = TRACKS.flatMap((track) => track.units)
  return (
    <ul className="mt-4 space-y-3">
      {units.map((unit) => {
        const skill = skills[unit.id]
        const percent = skill?.answered ? Math.round((skill.correct / skill.answered) * 100) : null
        const mastery = unitMastery(unit, progress)
        return (
          <li key={unit.id} title={skill ? t('profile.skillTooltip', { correct: skill.correct, answered: skill.answered }) : undefined}>
            <div className="mb-1 flex items-center justify-between gap-2 text-sm">
              <span className="flex items-center gap-2 font-semibold">
                {t(`learn.units.${unit.id}.title`)}
                {mastery !== null && mastery >= MASTERED && (
                  <span className="rounded-full bg-xp/20 px-2 py-0.5 text-[11px] font-black uppercase text-xp-dark dark:text-xp">{t('profile.mastered')}</span>
                )}
              </span>
              <span className="shrink-0 tabular-nums text-slate-600 dark:text-slate-400">
                {percent === null ? t('profile.notStarted') : `${percent}% • ${t('profile.mastery', { n: Math.round(mastery * 100) })}`}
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

// Security Score (blueprint #64): one number out of 1000, with the four parts it
// is made of as labelled meters (a single series, so no legend is needed).
function ScoreCard({ progress }) {
  const { t } = useI18n()
  const { score, level, parts, activeDays } = securityScore(progress)
  const details = {
    knowledge: t('profile.score.knowledgeText', { n: Math.round(parts.knowledge * 100) }),
    accuracy: t('profile.score.accuracyText'),
    consistency: t('profile.score.consistencyText', { n: activeDays }),
    handsOn: t('profile.score.handsOnText'),
  }
  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-center gap-5">
        <div className="text-center">
          <p className="font-display text-5xl font-black tabular-nums text-brand-dark dark:text-brand">{score}</p>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{t('profile.score.outOf')}</p>
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="flex items-center gap-2 font-display text-lg font-black">
            <ShieldCheck className="h-5 w-5 text-brand" aria-hidden="true" /> {t('profile.score.title')}
          </h2>
          <p className="mt-0.5 inline-block rounded-full bg-brand/15 px-2.5 py-0.5 text-sm font-bold text-brand-dark dark:text-brand">{t(`profile.score.levels.${level}`)}</p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{t('profile.score.text')}</p>
        </div>
      </div>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {Object.entries(SCORE_WEIGHTS).map(([id, weight]) => {
          const percent = Math.round(parts[id] * 100)
          return (
            <li key={id} title={details[id]}>
              <div className="mb-1 flex justify-between gap-2 text-sm">
                <span className="font-semibold">
                  {t(`profile.score.parts.${id}`)} <span className="text-xs text-slate-500">({Math.round(weight * 100)}%)</span>
                </span>
                <span className="tabular-nums text-slate-600 dark:text-slate-400">{percent}%</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700" aria-hidden="true">
                <div className="h-full rounded-full bg-brand-dark transition-all duration-700 dark:bg-brand" style={{ width: `${percent}%` }} />
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{details[id]}</p>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

export default function ProfilePage() {
  const { t, formatNumber } = useI18n()
  const progress = useProgress()
  const rank = getRank(progress.xp)

  // Draws a progress picture, then shares or downloads it.
  const [shareStatus, setShareStatus] = useState(null)
  async function shareCard() {
    const blob = await makeShareCard({
      app: APP_NAME,
      name: progress.name.trim() || t('profile.shareName'),
      rank: t(`ranks.${rank.current.id}`),
      stats: [
        [t('stats.xp'), formatNumber(progress.xp)],
        [t('stats.streak'), progress.streak],
        [t('profile.score.title'), securityScore(progress).score],
        [t('profile.badgesTitle'), BADGES.filter((badge) => badge.earned(progress)).length],
      ],
      footer: t('profile.shareFooter'),
    })
    setShareStatus(await shareOrDownload(blob, 'byteguard-progress.png', t('profile.shareText', { xp: progress.xp })))
  }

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
        <button
          type="button"
          onClick={shareCard}
          className="ml-auto flex shrink-0 items-center gap-1.5 rounded-xl border-2 border-slate-200 px-3 py-2 text-sm font-bold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
          aria-label={t('profile.share')}
        >
          <Share2 className="h-4 w-4" aria-hidden="true" /> <span className="hidden sm:inline">{t('profile.share')}</span>
        </button>
      </header>
      {shareStatus && (
        <p className="text-sm font-bold text-success-dark dark:text-success" role="status">
          {t(`profile.shareStatus.${shareStatus}`)}
        </p>
      )}

      <Part id="profile.stats">
      <Card className="p-5">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat icon={Zap} value={formatNumber(progress.xp)} label={t('stats.xp')} tone="border-brand/30 bg-brand/10 text-brand-dark dark:text-brand" />
          <Stat icon={Flame} value={progress.streak} label={t('profile.bestStreak', { n: progress.bestStreak })} tone="border-xp/30 bg-xp/10 text-xp-dark dark:text-xp" />
          <Stat icon={BadgeCheck} value={progress.completed.length} label={t('profile.lessonsDone')} tone="border-success/30 bg-success/10 text-success-dark dark:text-success" />
          <Stat icon={Sparkles} value={progress.perfectCount} label={t('profile.perfectLessons')} tone="border-lab/30 bg-lab/10 text-lab dark:text-violet-300" />
        </div>
      </Card>
      </Part>

      <div className="grid gap-6 sm:grid-cols-2">
        <Part id="profile.calendar">
        <Card className="p-5">
          <h2 className="font-display text-lg font-black">{t('profile.calendarTitle')}</h2>
          <ActivityCalendar history={progress.history} />
        </Card>
        </Part>
        <Part id="profile.week">
        <Card className="p-5">
          <h2 className="font-display text-lg font-black">{t('profile.weekTitle')}</h2>
          <WeekChart history={progress.history} />
        </Card>
        </Part>
      </div>

      <Part id="profile.score">
      <ScoreCard progress={progress} />
      </Part>

      <Part id="profile.skills">
      <Card className="p-5">
        <h2 className="font-display text-lg font-black">{t('profile.skillsTitle')}</h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">{t('profile.skillsText')}</p>
        <SkillChart progress={progress} />
      </Card>
      </Part>

      <Part id="profile.badges">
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
      </Part>

      <Part id="profile.certificates">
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
      </Part>

      {/* Hidden switch for testing and presentations */}
      <Part id="profile.demo">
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
      </Part>

      <Part id="profile.reset">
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
      </Part>
    </div>
  )
}
