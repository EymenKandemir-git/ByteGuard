// The home page: a track picker, then each unit as a circuit board of lesson
// "chips" (learn/CircuitUnit.jsx).
import { AnnouncementBanner, Part } from '../admin/Part.jsx'
import { CalendarCheck, Check, ChevronDown, ShieldCheck, Sparkles, Star, TrendingDown, Trophy, Zap } from 'lucide-react'
import { Fragment, useState } from 'react'
import { Link } from 'react-router'
import { TRACKS, isUnitComplete, trackStats, visibleUnits } from '../data/units.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { EventCard, StreakRisk, WhatsNewDialog } from '../components/LearnExtras.jsx'
import { nextStep, weakestUnit } from '../insights.js'
import CircuitUnit from '../learn/CircuitUnit.jsx'
import MobilePathUnit from '../learn/MobilePathUnit.jsx'
import { useProgress } from '../progress.jsx'

const TRACK_STORAGE_KEY = 'track'
// ---------- Track picker card ----------
function TrackCard({ track, selectedId, onSelect }) {
  const { t } = useI18n()
  const stats = trackStats(track)

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-5 dark:border-line dark:bg-card-dark">
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        {/* Tabs to switch track */}
        <div role="tablist" aria-label={t('learn.tracksLabel')} className="flex flex-wrap gap-1 rounded-full bg-slate-100 p-1 dark:bg-midnight">
          {TRACKS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={item.id === selectedId}
              onClick={() => onSelect(item.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                item.id === selectedId
                  ? 'bg-brand text-on-brand shadow'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {t(`learn.tracks.${item.id}.tab`)}
            </button>
          ))}
        </div>
        <Link to="/rules" className="hidden items-center gap-1.5 text-xs font-bold text-brand-dark hover:underline sm:flex dark:text-brand">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          {t('learn.rulesOfEngagement')}
        </Link>
      </div>

      <h1 className="mt-2.5 font-display text-lg font-extrabold sm:mt-4 sm:text-2xl">{t(`learn.tracks.${track.id}.title`)}</h1>
      <p className="mt-0.5 text-xs text-muted sm:mt-1 sm:text-sm">
        {t('learn.trackMeta', { units: stats.units, lessons: stats.lessons })}
      </p>
      <p className="mt-2 hidden text-sm font-semibold text-brand-dark sm:block dark:text-brand">
        {t('learn.outcome')} {t(`learn.tracks.${track.id}.outcome`)}
      </p>
    </section>
  )
}

// ---------- Domain heading (Track 1 groups its units by security domain) ----------
function DomainHeader({ domain, units }) {
  const { t } = useI18n()
  const { completed } = useProgress()
  const done = units.filter((unit) => isUnitComplete(unit, completed)).length
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1 px-1 pt-3">
      <div className="min-w-0">
        <h2 className="font-display text-lg font-extrabold sm:text-xl">{t(`learn.domains.${domain}.title`)}</h2>
        <p className="text-sm text-muted">{t(`learn.domains.${domain}.text`)}</p>
      </div>
      <p className="shrink-0 font-mono text-xs font-bold text-brand-ink">
        {t('learn.domainProgress', { done, total: units.length })}
      </p>
    </header>
  )
}

// ---------- Today's plan (blueprint #9 daily session + #60 next-best lesson) ----------
function PlanRow({ icon: Icon, done, title, text, to, action }) {
  return (
    <li className="flex items-center gap-3 py-2.5">
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${done ? 'bg-success text-white' : 'bg-brand/15 text-brand-ink'}`}>
        {done ? <Check className="h-5 w-5" aria-hidden="true" /> : <Icon className="h-5 w-5" aria-hidden="true" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className={`block font-bold ${done ? 'text-slate-500 line-through dark:text-slate-400' : ''}`}>{title}</span>
        {text && <span className="block truncate text-xs text-muted">{text}</span>}
      </span>
      {to && !done && (
        <Link to={to} className="shrink-0 rounded-xl bg-brand px-3 py-1.5 text-xs font-extrabold text-on-brand hover:bg-brand-dark">
          {action}
        </Link>
      )}
    </li>
  )
}

function TodayPlan({ trackId }) {
  const { t } = useI18n()
  const progress = useProgress()
  const [mobileOpen, setMobileOpen] = useState(false)
  const next = nextStep(progress.completed, trackId)
  const weak = weakestUnit(progress.skills)
  const started = progress.completed.length > 0
  const goalDone = progress.day.xp >= progress.dailyGoal

  return (
    <section className="rounded-2xl border-[1.5px] border-brand/30 bg-white p-3.5 sm:p-5 dark:bg-card-dark" aria-labelledby="today-title">
      {/* Phone-only collapsible trigger so Unit 1 + START sit right in view */}
      <button
        type="button"
        onClick={() => setMobileOpen((open) => !open)}
        aria-expanded={mobileOpen}
        className="flex w-full items-center justify-between gap-2 text-left sm:hidden"
      >
        <span className="flex items-center gap-2 font-display text-sm font-extrabold">
          <CalendarCheck className="h-4 w-4 text-brand" aria-hidden="true" />
          {t('today.title')}
        </span>
        <span className="flex items-center gap-2">
          <span className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-extrabold ${goalDone ? 'bg-success/15 text-success-dark dark:text-success' : 'bg-brand-soft text-brand-ink'}`}>
            {progress.day.xp}/{progress.dailyGoal} XP
          </span>
          <ChevronDown className={`h-4 w-4 text-muted transition-transform ${mobileOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
        </span>
      </button>

      {/* Tablet & desktop always-visible heading */}
      <h2 id="today-title" className="hidden items-center gap-2 font-display text-lg font-extrabold sm:flex">
        <CalendarCheck className="h-5 w-5 text-brand" aria-hidden="true" /> {t('today.title')}
      </h2>

      <div className={`${mobileOpen ? 'mt-2 block' : 'hidden'} sm:mt-1 sm:block`}>
        <ul className="divide-y divide-line">
          {started && (
            <PlanRow
              icon={Sparkles}
              done={Boolean(progress.day.session)}
              title={t('today.session')}
              text={t('today.sessionText', { n: progress.dueReviews })}
              to="/practice/session/today"
              action={t('today.start')}
            />
          )}
          {next ? (
            <PlanRow
              icon={Star}
              title={t('today.next', { lesson: t(`learn.units.${next.unit.id}.lessons.${next.step.id}`) })}
              text={t(`learn.units.${next.unit.id}.title`)}
              to={`/lesson/${next.unit.id}/${next.step.id}`}
              action={t('today.go')}
            />
          ) : (
            <PlanRow icon={Trophy} done title={t('today.trackDone')} />
          )}
          {weak ? (
            <PlanRow
              icon={TrendingDown}
              title={t('today.weak', { unit: t(`learn.units.${weak.unit.id}.title`) })}
              text={t('today.weakText', { n: weak.percent })}
              to="/practice/session/weak"
              action={t('today.practise')}
            />
          ) : (
            <PlanRow icon={Zap} done={goalDone} title={t('today.goal', { xp: progress.day.xp, goal: progress.dailyGoal })} />
          )}
        </ul>
        {!started && !progress.placementDone && (
          <p className="mt-3 rounded-xl bg-slate-100 px-3 py-2 text-sm dark:bg-midnight">
            {t('today.placement')}{' '}
            <Link to={`/placement/${trackId}`} className="font-bold text-brand-dark underline dark:text-brand">
              {t('today.placementLink')}
            </Link>
          </p>
        )}
      </div>
    </section>
  )
}

export default function LearnPage() {
  const { t } = useI18n()
  // Remember the chosen track between visits.
  const [trackId, setTrackId] = useState(() => {
    const saved = localStorage.getItem(TRACK_STORAGE_KEY)
    return TRACKS.some((track) => track.id === saved) ? saved : TRACKS[0].id
  })
  const track = TRACKS.find((item) => item.id === trackId)
  const { unlockAll } = useProgress()

  function selectTrack(id) {
    localStorage.setItem(TRACK_STORAGE_KEY, id)
    setTrackId(id)
  }

  return (
    <div className="mx-auto w-full max-w-[80rem] space-y-5">
      {/* Reminder so demo mode is never left on by accident */}
      {unlockAll && (
        <p className="rounded-xl bg-xp/15 px-4 py-2 text-sm font-semibold text-xp-dark dark:text-xp">
          {t('profile.demo.banner')}{' '}
          <Link to="/settings" className="underline">
            {t('profile.demo.turnOff')}
          </Link>
        </p>
      )}
      <AnnouncementBanner />
      <Part id="learn.whatsNew">
        <WhatsNewDialog />
      </Part>
      <Part id="learn.streakRisk">
        <StreakRisk />
      </Part>
      <Part id="learn.todayPlan">
      <TodayPlan trackId={trackId} />
      </Part>
      <Part id="learn.event">
        <EventCard />
      </Part>
      <Part id="learn.trackCard">
      <TrackCard track={track} selectedId={trackId} onSelect={selectTrack} />
      </Part>
      {visibleUnits(track).map((unit, index, units) => (
        <Fragment key={unit.id}>
          {/* A heading before the first unit of each domain (Track 1 only) */}
          {unit.domain && unit.domain !== units[index - 1]?.domain && (
            <DomainHeader domain={unit.domain} units={units.filter((other) => other.domain === unit.domain)} />
          )}
          {/* Phone-only (< 640px) winding S-curve path with 3D matte unit cards */}
          <div className="sm:hidden">
            <MobilePathUnit unit={unit} />
          </div>
          {/* Tablet & desktop (>= 640px) interactive circuit board */}
          <div className="hidden sm:block">
            <CircuitUnit unit={unit} />
          </div>
        </Fragment>
      ))}
    </div>
  )
}
