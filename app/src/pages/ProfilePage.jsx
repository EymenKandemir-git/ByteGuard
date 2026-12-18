// /profile  Certificates and learner statistics (opened by clicking the profile picture in TopBar).
import { Part } from '../admin/Part.jsx'
import {
  BadgeCheck,
  BarChart3,
  CalendarDays,
  Flame,
  GraduationCap,
  Share2,
  ShieldCheck,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../auth/AuthProvider.jsx'
import Mascot from '../components/Mascot.jsx'
import { Card, ProgressBar, monoTag, primaryButton, secondaryButton } from '../components/ui.jsx'
import { APP_NAME } from '../config.js'
import { BADGES } from '../data/badges.js'
import { TRACKS, stepKey } from '../data/units.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { MASTERED, SCORE_WEIGHTS, securityScore, unitMastery } from '../insights.js'
import { dayKey, getRank, useProgress } from '../progress.jsx'
import { makeShareCard, shareOrDownload } from '../shareCard.js'

const unitSteps = (unit) => unit.steps.map((step) => stepKey(unit.id, step.id))

function Stat({ icon: Icon, value, label, tone }) {
  return (
    <div className={`flex min-w-0 items-center gap-3 rounded-2xl border-[1.5px] p-4 ${tone}`}>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-card/70">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-mono text-2xl font-extrabold leading-tight">{value}</p>
        <p className="mt-0.5 break-words text-xs font-semibold leading-snug text-muted">{label}</p>
      </div>
    </div>
  )
}

// The last 35 days as a calendar grid. A flame = XP earned that day.
function ActivityCalendar({ history }) {
  const { t, language } = useI18n()
  const [today] = useState(() => new Date())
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
            className={`flex h-9 items-center justify-center rounded-lg border text-xs font-bold ${
              xp > 0
                ? 'border-streak-bd bg-streak-bg text-streak-tx'
                : 'border-line bg-surface/60 text-muted'
            } ${isToday ? 'ring-2 ring-brand ring-offset-1 ring-offset-card' : ''}`}
          >
            {xp > 0 ? <Flame className="h-4 w-4" fill="currentColor" aria-hidden="true" /> : date.getDate()}
          </li>
        )
      })}
    </ol>
  )
}

// XP per day for the last 7 days.
function WeekChart({ history }) {
  const { t, language } = useI18n()
  const [today] = useState(() => new Date())
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(today)
    date.setDate(today.getDate() - (6 - i))
    return { date, xp: history[dayKey(date)] ?? 0 }
  })
  const max = Math.max(50, ...days.map((day) => day.xp))
  return (
    <div
      className="mt-4 flex h-44 items-end gap-2"
      role="img"
      aria-label={days.map((d) => `${d.date.toLocaleDateString(language, { weekday: 'long' })} ${d.xp} XP`).join(', ')}
    >
      {days.map(({ date, xp }) => (
        <div key={dayKey(date)} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5" title={t('profile.xpThatDay', { n: xp })}>
          <span className="font-mono text-[11px] font-bold tabular-nums text-muted">{xp > 0 ? xp : ''}</span>
          <div className="flex w-full flex-1 items-end justify-center">
            <div
              className="w-full max-w-10 rounded-t-md bg-brand transition-all duration-700"
              style={{ height: `${(xp / max) * 100}%`, minHeight: xp > 0 ? 4 : 0 }}
            />
          </div>
          <span className="truncate text-xs font-semibold text-muted">{date.toLocaleDateString(language, { weekday: 'short' })}</span>
        </div>
      ))}
    </div>
  )
}

// Skill mastery across all units in a tidy multi-column grid (no tall column imbalance).
function SkillChart({ progress }) {
  const { t } = useI18n()
  const { skills } = progress
  const units = TRACKS.flatMap((track) => track.units)
  return (
    <ul className="mt-4 grid gap-x-6 gap-y-3 md:grid-cols-2 xl:grid-cols-3">
      {units.map((unit) => {
        const skill = skills[unit.id]
        const percent = skill?.answered ? Math.round((skill.correct / skill.answered) * 100) : null
        const mastery = unitMastery(unit, progress)
        return (
          <li
            key={unit.id}
            title={skill ? t('profile.skillTooltip', { correct: skill.correct, answered: skill.answered }) : undefined}
            className="min-w-0 rounded-xl border border-line bg-surface/50 px-3 py-2.5"
          >
            <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
              <span className="flex min-w-0 items-center gap-1.5 font-bold text-ink">
                <span className="truncate">{t(`learn.units.${unit.id}.title`)}</span>
                {mastery !== null && mastery >= MASTERED && (
                  <span className="shrink-0 rounded-md border border-streak-bd bg-streak-bg px-1.5 py-0.5 font-mono text-[10px] font-extrabold uppercase text-streak-tx">
                    {t('profile.mastered')}
                  </span>
                )}
              </span>
              <span className="shrink-0 font-mono text-[11px] font-semibold tabular-nums text-muted">
                {percent === null ? t('profile.notStarted') : `${percent}%`}
              </span>
            </div>
            <ProgressBar percent={percent ?? 0} label={t(`learn.units.${unit.id}.title`)} />
          </li>
        )
      })}
    </ul>
  )
}

// Security Score (0–1000) with its four weighted pillars.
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
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex h-20 w-24 shrink-0 flex-col items-center justify-center rounded-2xl border border-brand-border bg-brand-soft text-center">
          <p className="font-mono text-3xl font-extrabold leading-none tabular-nums text-brand-ink">{score}</p>
          <p className="mt-1 font-mono text-[11px] font-bold text-muted">{t('profile.score.outOf')}</p>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-ink">
              <ShieldCheck className="h-5 w-5 shrink-0 text-brand-ink" aria-hidden="true" /> {t('profile.score.title')}
            </h2>
            <span className={monoTag}>{t(`profile.score.levels.${level}`)}</span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-muted">{t('profile.score.text')}</p>
        </div>
      </div>

      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {Object.entries(SCORE_WEIGHTS).map(([id, weight]) => {
          const percent = Math.round(parts[id] * 100)
          return (
            <li key={id} title={details[id]} className="min-w-0 rounded-xl border border-line bg-surface/50 p-3">
              <div className="mb-1.5 flex items-baseline justify-between gap-2 text-xs">
                <span className="truncate font-bold text-ink">
                  {t(`profile.score.parts.${id}`)}{' '}
                  <span className="font-mono text-[11px] font-normal text-muted">({Math.round(weight * 100)}%)</span>
                </span>
                <span className="shrink-0 font-mono font-bold tabular-nums text-brand-ink">{percent}%</span>
              </div>
              <ProgressBar percent={percent} label={t(`profile.score.parts.${id}`)} />
              <p className="mt-1.5 break-words text-[11px] leading-snug text-muted">{details[id]}</p>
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
  const auth = useAuth()
  const rank = getRank(progress.xp)
  const displayName = auth?.user?.displayName || progress.name.trim() || t('nav.profile')

  const [shareStatus, setShareStatus] = useState(null)
  async function shareCard() {
    const blob = await makeShareCard({
      app: APP_NAME,
      name: displayName,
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

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 pb-6">
      {/* Profile Header */}
      <header className="flex flex-wrap items-center gap-4">
        <span className="grid h-18 w-18 shrink-0 place-items-center rounded-2xl border-[1.5px] border-brand-border bg-brand-soft">
          <Mascot className="h-14 w-14" mood="proud" />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-2xl font-extrabold tracking-tight sm:text-3xl">{displayName}</h1>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <span className={monoTag}>
              <Trophy className="h-3.5 w-3.5" aria-hidden="true" /> {t(`ranks.${rank.current.id}`)}
            </span>
            {rank.next && (
              <span className="text-xs font-semibold text-muted">
                {formatNumber(progress.xp)} / {formatNumber(rank.next.minXp)} XP
              </span>
            )}
          </div>
        </div>
        <button type="button" onClick={shareCard} className={`${secondaryButton} shrink-0`} aria-label={t('profile.share')}>
          <Share2 className="h-4 w-4 text-brand-ink" aria-hidden="true" />
          <span>{t('profile.share')}</span>
        </button>
      </header>

      {shareStatus && (
        <p className="rounded-xl border border-xpbox-bd bg-xpbox-bg px-4 py-2.5 text-sm font-bold text-xpbox-tx" role="status">
          {t(`profile.shareStatus.${shareStatus}`)}
        </p>
      )}

      {/* Full-width Key Stats Row (roomy cards so labels never overflow) */}
      <Part id="profile.stats">
        <Card className="p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat
              icon={Zap}
              value={formatNumber(progress.xp)}
              label={t('stats.xp')}
              tone="border-brand-border bg-brand-soft text-brand-ink"
            />
            <Stat
              icon={Flame}
              value={progress.streak}
              label={t('profile.bestStreak', { n: progress.bestStreak })}
              tone="border-streak-bd bg-streak-bg text-streak-tx"
            />
            <Stat
              icon={BadgeCheck}
              value={progress.completed.length}
              label={t('profile.lessonsDone')}
              tone="border-xpbox-bd bg-xpbox-bg text-xpbox-tx"
            />
            <Stat
              icon={Sparkles}
              value={progress.perfectCount}
              label={t('profile.perfectLessons')}
              tone="border-gems-bd bg-gems-bg text-gems-tx"
            />
          </div>
        </Card>
      </Part>

      {/* Balanced 2-Column Certificates & Analytics Grid (zero empty gaps) */}
      <div className="grid items-stretch gap-5 xl:grid-cols-2">
        {/* Left column: Certificates + Last 7 Days XP */}
        <div className="flex flex-col gap-5">
          <Part id="profile.certificates">
            <Card className="p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-ink">
                  <GraduationCap className="h-5 w-5 text-brand-ink" aria-hidden="true" /> {t('profile.certificatesTitle')}
                </h2>
                <span className={monoTag}>
                  {TRACKS.filter((track) => track.units.flatMap(unitSteps).every((k) => progress.completed.includes(k))).length}/{TRACKS.length}
                </span>
              </div>

              <ul className="mt-4 space-y-3">
                {TRACKS.map((track) => {
                  const keys = track.units.flatMap(unitSteps)
                  const done = keys.filter((key) => progress.completed.includes(key)).length
                  const percent = keys.length ? Math.round((done / keys.length) * 100) : 0
                  const earned = done === keys.length && keys.length > 0
                  return (
                    <li key={track.id} className="rounded-xl border border-line bg-surface/60 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="flex min-w-0 items-center gap-2 text-sm font-extrabold text-ink">
                          <GraduationCap className={`h-4 w-4 shrink-0 ${earned ? 'text-xpbox-tx' : 'text-brand-ink'}`} aria-hidden="true" />
                          <span className="truncate">{t(`learn.tracks.${track.id}.title`)}</span>
                        </span>
                        <span className="shrink-0 font-mono text-xs font-bold text-muted">
                          {t('profile.certificateProgress', { done, total: keys.length })} ({percent}%)
                        </span>
                      </div>
                      <div className="mt-2.5">
                        <ProgressBar percent={percent} colorClass="bg-linear-to-r from-brand to-success" label={t(`learn.tracks.${track.id}.title`)} />
                      </div>
                      <div className="mt-3 flex items-center justify-end">
                        {earned ? (
                          <Link to={`/certificate/${track.id}`} className={`${primaryButton} px-3.5 py-1.5 text-xs`}>
                            {t('profile.viewCertificate')}
                          </Link>
                        ) : (
                          <Link to="/learn" className={`${secondaryButton} px-3.5 py-1.5 text-xs`}>
                            {t('nav.learn')}
                          </Link>
                        )}
                      </div>
                    </li>
                  )
                })}
              </ul>
            </Card>
          </Part>

          <Part id="profile.week">
            <Card className="flex flex-1 flex-col justify-between p-5">
              <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-ink">
                <BarChart3 className="h-5 w-5 text-brand-ink" aria-hidden="true" /> {t('profile.weekTitle')}
              </h2>
              <WeekChart history={progress.history} />
            </Card>
          </Part>
        </div>

        {/* Right column: Security Score + Activity Calendar */}
        <div className="flex flex-col gap-5">
          <Part id="profile.score">
            <ScoreCard progress={progress} />
          </Part>

          <Part id="profile.calendar">
            <Card className="flex flex-1 flex-col justify-between p-5">
              <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-ink">
                <CalendarDays className="h-5 w-5 text-brand-ink" aria-hidden="true" /> {t('profile.calendarTitle')}
              </h2>
              <ActivityCalendar history={progress.history} />
            </Card>
          </Part>
        </div>
      </div>

      {/* Full-width Skill Mastery Grid */}
      <Part id="profile.skills">
        <Card className="p-5">
          <h2 className="font-display text-lg font-extrabold text-ink">{t('profile.skillsTitle')}</h2>
          <p className="mt-0.5 text-xs text-muted">{t('profile.skillsText')}</p>
          <SkillChart progress={progress} />
        </Card>
      </Part>
    </div>
  )
}
