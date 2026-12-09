// The home page: a track picker, then each unit as a circuit board of lesson
// "chips" (learn/CircuitUnit.jsx). The older winding path of round nodes is
// still here: the "Path" button switches to it (the choice is remembered).
import { AnnouncementBanner, Part } from '../admin/Part.jsx'
import { BookOpen, CalendarCheck, Check, FastForward, FlaskConical, Lock, ShieldCheck, Sparkles, Star, TrendingDown, Trophy, Zap } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import Mascot from '../components/Mascot.jsx'
import { STEP_XP, TRACKS, trackStats, visibleUnits, withStatus } from '../data/units.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { EventCard, StreakRisk, WhatsNewDialog } from '../components/LearnExtras.jsx'
import { themeOf } from '../data/unitThemes.js'
import { nextStep, weakestUnit } from '../insights.js'
import CircuitUnit from '../learn/CircuitUnit.jsx'
import { REPLAY_XP, useProgress } from '../progress.jsx'

const TRACK_STORAGE_KEY = 'track'
const VIEW_STORAGE_KEY = 'learnView' // 'circuit' (default) or 'path'
const VIEWS = ['circuit', 'path']

// Sideways shift (in pixels) for each node, so the path snakes left and right.
const OFFSETS = [0, -45, -70, -45, 0, 45, 70, 45]

const TYPE_ICONS = { lesson: Star, lab: FlaskConical, checkpoint: Trophy }

// Colours for each state. The chunky bottom border gives the "3D" look.
// Open lessons take the colour of their unit, so every unit looks different.
function nodeColors(step, theme) {
  if (step.status === 'locked')
    return 'bg-slate-300 border-slate-400 text-slate-500 dark:bg-slate-700 dark:border-slate-800 dark:text-slate-400'
  if (step.status === 'done') return 'bg-xp border-xp-dark text-white'
  if (step.type === 'lab') return 'bg-lab border-lab-dark text-white'
  return `${theme.solid} ${theme.dark} text-white`
}

// ---------- Track picker card ----------
function TrackCard({ track, selectedId, onSelect }) {
  const { t } = useI18n()
  const stats = trackStats(track)

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-700 dark:bg-card-dark">
      <div className="flex flex-wrap items-center justify-between gap-3">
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
                  ? 'bg-brand text-white shadow'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {t(`learn.tracks.${item.id}.tab`)}
            </button>
          ))}
        </div>
        <Link to="/rules" className="flex items-center gap-1.5 text-xs font-bold text-brand-dark hover:underline dark:text-brand">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          {t('learn.rulesOfEngagement')}
        </Link>
      </div>

      <h1 className="mt-3 font-display text-xl font-black sm:mt-4 sm:text-2xl">{t(`learn.tracks.${track.id}.title`)}</h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
        {t('learn.trackMeta', { units: stats.units, lessons: stats.lessons })}
      </p>
      <p className="mt-2 hidden text-sm font-semibold text-brand-dark sm:block dark:text-brand">
        {t('learn.outcome')} {t(`learn.tracks.${track.id}.outcome`)}
      </p>
    </section>
  )
}

// ---------- The small card that opens under a node ----------
function NodePopover({ step, unitId, title, xpText, onClose }) {
  const { t } = useI18n()
  const navigate = useNavigate()
  const ref = useRef(null)

  // Close when clicking outside or pressing Escape.
  useEffect(() => {
    const onClick = (event) => !ref.current?.parentElement?.contains(event.target) && onClose()
    const onKey = (event) => event.key === 'Escape' && onClose()
    document.addEventListener('click', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('click', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  const locked = step.status === 'locked'
  const tone = locked ? 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200' : step.type === 'lab' ? 'bg-lab text-white' : 'bg-brand text-white'

  return (
    <div ref={ref} role="dialog" aria-label={title} className={`absolute left-1/2 top-full z-20 mt-3 w-64 -translate-x-1/2 animate-pop rounded-2xl p-4 text-left shadow-xl ${tone}`}>
      {/* the little arrow pointing at the node */}
      <span className={`absolute -top-2 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 ${tone}`} aria-hidden="true" />
      <p className="relative font-display text-lg font-black leading-tight">{title}</p>
      <p className="relative mt-1 text-sm opacity-90">{locked ? t('learn.lockedHint') : xpText}</p>
      {!locked && (
        <button
          type="button"
          autoFocus
          onClick={() => navigate(`/lesson/${unitId}/${step.id}`)}
          className={`btn-3d relative mt-3 w-full rounded-xl border-slate-300 bg-white px-4 py-2.5 font-display text-sm font-extrabold uppercase tracking-wider ${
            step.type === 'lab' ? 'text-lab' : 'text-brand-dark'
          }`}
        >
          {step.status === 'done' ? t('learn.review') : t('learn.start')}
        </button>
      )}
    </div>
  )
}

// ---------- One node on the path ----------
function PathNode({ step, unitId, index, open, onToggle }) {
  const { t } = useI18n()

  const title = t(`learn.units.${unitId}.lessons.${step.id}`)
  const statusText = t(`learn.status.${step.status}`)
  const xpText = t('learn.xpReward', { n: step.status === 'done' ? REPLAY_XP : STEP_XP[step.type] })
  const Icon = step.status === 'locked' ? Lock : step.status === 'done' ? Check : TYPE_ICONS[step.type]
  const size = step.type === 'checkpoint' ? 'h-20 w-20' : 'h-[4.5rem] w-[4.5rem]'
  const theme = themeOf(unitId)
  const offset = OFFSETS[index % OFFSETS.length]

  return (
    // z-20 when open, so the card isn't hidden behind the next node
    <li className={`relative flex flex-col items-center gap-2 ${open ? 'z-20' : ''}`} style={{ transform: `translateX(${offset}px)` }}>
      <div className="relative">
        {/* Pulsing ring and a "START" bubble on the current node */}
        {step.status === 'current' && (
          <>
            <span className="absolute -inset-2 animate-pulse-ring rounded-full border-4 border-slate-300 dark:border-slate-600" aria-hidden="true" />
            <span className="absolute -top-9 left-1/2 -translate-x-1/2 animate-float whitespace-nowrap rounded-xl border-2 border-slate-200 bg-white px-3 py-1 font-display text-xs font-black uppercase tracking-wider text-brand-dark shadow dark:border-slate-700 dark:bg-card-dark dark:text-brand" aria-hidden="true">
              {t('learn.start')}
            </span>
            {/* Byte stands beside the current node, on the side with more room */}
            <Part id="learn.pathMascot">
            <Mascot className={`absolute top-1/2 h-16 w-16 -translate-y-1/2 animate-float ${offset > 0 ? '-left-24' : '-right-24'}`} mood="happy" />
            </Part>
          </>
        )}
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          className={`btn-3d relative flex items-center justify-center rounded-full shadow-lg ${size} ${nodeColors(step, theme)}`}
          aria-label={`${title}: ${statusText}, ${xpText}`}
        >
          <Icon className="h-8 w-8" strokeWidth={2.5} aria-hidden="true" />
        </button>
        {open && <NodePopover step={step} unitId={unitId} title={title} xpText={xpText} onClose={onToggle} />}
      </div>
      {/* Only the next lesson shows its name (tap any node to see the others) */}
      {step.status === 'current' && (
        <span className={`max-w-48 text-center font-display text-sm font-extrabold ${theme.text}`} aria-hidden="true">
          {title}
        </span>
      )}
    </li>
  )
}

// ---------- A unit: banner + path ----------
function UnitSection({ unit }) {
  const { t } = useI18n()
  const { completed, unlockAll } = useProgress()
  const steps = withStatus(unit, completed, unlockAll)
  const [openId, setOpenId] = useState(null)
  const unitLocked = steps.every((step) => step.status === 'locked')
  const theme = themeOf(unit.id)
  const UnitIcon = theme.icon
  const doneCount = steps.filter((step) => step.status === 'done').length

  return (
    <section aria-labelledby={`unit-${unit.id}`}>
      {/* The banner sticks under the header while you scroll through this unit */}
      <div
        className={`sticky top-[4.5rem] z-10 flex items-center justify-between gap-4 rounded-3xl border-b-4 px-5 py-4 text-white shadow-md sm:py-5 ${
          unitLocked ? 'border-slate-600 bg-slate-500 dark:bg-slate-700' : `${theme.dark} bg-linear-to-br ${theme.gradient}`
        }`}
      >
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-widest opacity-90">
            {t(`learn.stages.${unit.stage}`)} • {t('learn.unitLabel', { n: unit.number })}
          </p>
          <h2 id={`unit-${unit.id}`} className="mt-1 font-display text-xl font-black sm:text-2xl">
            {t('learn.unitLabel', { n: unit.number })}: {t(`learn.units.${unit.id}.title`)}
          </h2>
          <p className="mt-1 hidden text-sm opacity-90 sm:block">{t(`learn.units.${unit.id}.description`)}</p>
          <p className="mt-1 text-xs font-bold opacity-90">{t('learn.unitProgress', { done: doneCount, total: steps.length })}</p>
        </div>
        <div className="flex shrink-0 flex-col gap-2">
          <Link
            to={`/guidebook/${unit.id}`}
            className="btn-3d flex items-center gap-2 rounded-xl border-white/30 bg-white/15 px-3 py-2 text-xs font-extrabold uppercase tracking-wider hover:bg-white/25"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{t('learn.guidebook')}</span>
          </Link>
          {/* Blueprint: learners can "test out" of a unit they already know */}
          {unitLocked && (
            <Link
              to={`/testout/${unit.id}`}
              className="btn-3d flex items-center gap-2 rounded-xl border-white/30 bg-white/15 px-3 py-2 text-xs font-extrabold uppercase tracking-wider hover:bg-white/25"
              title={t('learn.testOutHint')}
            >
              <FastForward className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">{t('learn.testOut')}</span>
            </Link>
          )}
        </div>
      </div>

      <div className="relative">
      {/* Big faded unit icons beside the path, so the sides never look empty */}
      <UnitIcon className={`pointer-events-none absolute right-2 top-16 h-24 w-24 -rotate-12 opacity-15 sm:right-10 ${theme.text}`} aria-hidden="true" />
      <UnitIcon className={`pointer-events-none absolute bottom-16 left-2 h-20 w-20 rotate-12 opacity-10 sm:left-10 ${theme.text}`} aria-hidden="true" />
      <ol className="relative flex flex-col items-center gap-7 py-12">
        {steps.map((step, index) => (
          <PathNode
            key={step.id}
            step={step}
            unitId={unit.id}
            index={index}
            open={openId === step.id}
            onToggle={() => setOpenId((current) => (current === step.id ? null : step.id))}
          />
        ))}
      </ol>
      </div>
    </section>
  )
}

// ---------- Today's plan (blueprint #9 daily session + #60 next-best lesson) ----------
function PlanRow({ icon: Icon, done, title, text, to, action }) {
  return (
    <li className="flex items-center gap-3 py-2.5">
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${done ? 'bg-success text-white' : 'bg-brand/15 text-brand-dark dark:text-brand'}`}>
        {done ? <Check className="h-5 w-5" aria-hidden="true" /> : <Icon className="h-5 w-5" aria-hidden="true" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className={`block font-bold ${done ? 'text-slate-500 line-through dark:text-slate-400' : ''}`}>{title}</span>
        {text && <span className="block truncate text-xs text-slate-600 dark:text-slate-400">{text}</span>}
      </span>
      {to && !done && (
        <Link to={to} className="shrink-0 rounded-xl bg-brand px-3 py-1.5 text-xs font-black uppercase tracking-wider text-white hover:bg-brand-dark">
          {action}
        </Link>
      )}
    </li>
  )
}

function TodayPlan({ trackId }) {
  const { t } = useI18n()
  const progress = useProgress()
  const next = nextStep(progress.completed, trackId)
  const weak = weakestUnit(progress.skills)
  const started = progress.completed.length > 0
  const goalDone = progress.day.xp >= progress.dailyGoal

  return (
    <section className="rounded-3xl border-2 border-brand/30 bg-white p-5 dark:bg-card-dark" aria-labelledby="today-title">
      <h2 id="today-title" className="flex items-center gap-2 font-display text-lg font-black">
        <CalendarCheck className="h-5 w-5 text-brand" aria-hidden="true" /> {t('today.title')}
      </h2>
      <ul className="mt-1 divide-y divide-slate-200 dark:divide-slate-700">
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
  const [view, setView] = useState(() => (localStorage.getItem(VIEW_STORAGE_KEY) === 'path' ? 'path' : 'circuit'))

  function selectTrack(id) {
    localStorage.setItem(TRACK_STORAGE_KEY, id)
    setTrackId(id)
  }

  function pickView(next) {
    localStorage.setItem(VIEW_STORAGE_KEY, next)
    setView(next)
  }

  return (
    <div className={`mx-auto space-y-6 ${view === 'circuit' ? 'max-w-4xl' : 'max-w-2xl'}`}>
      {/* Reminder so demo mode is never left on by accident */}
      {unlockAll && (
        <p className="rounded-xl bg-xp/15 px-4 py-2 text-sm font-semibold text-xp-dark dark:text-xp">
          {t('profile.demo.banner')}{' '}
          <Link to="/profile" className="underline">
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
      {/* Circuit board or the classic path */}
      <div className="flex justify-end">
        <div role="group" aria-label={t('learn.circuit.viewLabel')} className="flex gap-1 rounded-full bg-slate-100 p-1 text-xs font-bold dark:bg-card-dark">
          {VIEWS.map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => pickView(v)}
              className={`rounded-full px-3 py-1.5 transition ${view === v ? 'bg-brand text-white shadow' : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'}`}
            >
              {t(v === 'circuit' ? 'learn.circuit.viewCircuit' : 'learn.circuit.viewPath')}
            </button>
          ))}
        </div>
      </div>
      {visibleUnits(track).map((unit) =>
        view === 'circuit' ? <CircuitUnit key={unit.id} unit={unit} /> : <UnitSection key={unit.id} unit={unit} />,
      )}
    </div>
  )
}
