// The home page: a track picker, then for each unit a banner and the winding
// path of lesson "nodes".
import { BookOpen, Check, FlaskConical, Lock, ShieldCheck, Star, Trophy } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { STEP_XP, TRACKS, trackStats, withStatus } from '../data/units.js'
import { REPLAY_XP, useProgress } from '../progress.jsx'

const TRACK_STORAGE_KEY = 'track'

// Sideways shift (in pixels) for each node, so the path snakes left and right.
const OFFSETS = [0, -45, -70, -45, 0, 45, 70, 45]

const TYPE_ICONS = { lesson: Star, lab: FlaskConical, checkpoint: Trophy }

// Colours for each state. The chunky bottom border gives the "3D" look.
function nodeColors(step) {
  if (step.status === 'locked')
    return 'bg-slate-300 border-slate-400 text-slate-500 dark:bg-slate-700 dark:border-slate-800 dark:text-slate-400'
  if (step.status === 'done') return 'bg-xp border-xp-dark text-white'
  if (step.type === 'lab') return 'bg-lab border-lab-dark text-white'
  return 'bg-brand border-brand-dark text-white'
}

// ---------- Track picker card ----------
function TrackCard({ track, selectedId, onSelect }) {
  const { t } = useI18n()
  const stats = trackStats(track)

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-card-dark">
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

      <h1 className="mt-4 font-display text-2xl font-black">{t(`learn.tracks.${track.id}.title`)}</h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
        {t('learn.trackMeta', { units: stats.units, lessons: stats.lessons })}
      </p>
      <p className="mt-2 text-sm font-semibold text-brand-dark dark:text-brand">
        {t('learn.outcome')} {t(`learn.tracks.${track.id}.outcome`)}
      </p>
    </section>
  )
}

// ---------- One node on the path ----------
function PathNode({ step, unitId, index }) {
  const { t } = useI18n()
  const navigate = useNavigate()

  const title = t(`learn.units.${unitId}.lessons.${step.id}`)
  const statusText = t(`learn.status.${step.status}`)
  const xpText = t('learn.xpReward', { n: step.status === 'done' ? REPLAY_XP : STEP_XP[step.type] })
  const Icon = step.status === 'locked' ? Lock : step.status === 'done' ? Check : TYPE_ICONS[step.type]
  const size = step.type === 'checkpoint' ? 'h-20 w-20' : 'h-16 w-16'

  return (
    <li className="flex flex-col items-center gap-2" style={{ transform: `translateX(${OFFSETS[index % OFFSETS.length]}px)` }}>
      <div className="relative">
        {/* Pulsing ring around the current node */}
        {step.status === 'current' && (
          <span className="absolute -inset-2 animate-pulse-ring rounded-full border-4 border-brand" aria-hidden="true" />
        )}
        <button
          type="button"
          disabled={step.status === 'locked'}
          onClick={() => navigate(`/lesson/${unitId}/${step.id}`)}
          className={`btn-3d relative flex items-center justify-center rounded-full shadow-lg ${size} ${nodeColors(step)}`}
          aria-label={`${title}: ${statusText}, ${xpText}`}
        >
          <Icon className="h-7 w-7" strokeWidth={2.5} aria-hidden="true" />
        </button>
      </div>
      {/* Status pill, e.g. "UP NEXT • +100 XP" */}
      <span
        className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
          step.status === 'current'
            ? 'bg-brand/15 text-brand-dark dark:text-brand'
            : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
        }`}
        aria-hidden="true"
      >
        {statusText} • {xpText}
      </span>
      <span className="max-w-48 text-center font-display text-sm font-extrabold text-slate-800 dark:text-slate-100" aria-hidden="true">
        {title}
      </span>
    </li>
  )
}

// ---------- A unit: banner + path ----------
function UnitSection({ unit }) {
  const { t } = useI18n()
  const { completed, unlockAll } = useProgress()
  const steps = withStatus(unit, completed, unlockAll)

  return (
    <section aria-labelledby={`unit-${unit.id}`}>
      <div className="flex items-center justify-between gap-4 rounded-3xl border-b-4 border-brand-dark bg-linear-to-br from-brand-dark to-brand px-5 py-5 text-white shadow-md">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-widest opacity-90">
            {t(`learn.stages.${unit.stage}`)} • {t('learn.unitLabel', { n: unit.number })}
          </p>
          <h2 id={`unit-${unit.id}`} className="mt-1 font-display text-xl font-black sm:text-2xl">
            {t('learn.unitLabel', { n: unit.number })}: {t(`learn.units.${unit.id}.title`)}
          </h2>
          <p className="mt-1 text-sm opacity-90">{t(`learn.units.${unit.id}.description`)}</p>
        </div>
        <Link
          to={`/guidebook/${unit.id}`}
          className="btn-3d flex shrink-0 items-center gap-2 rounded-xl border-white/30 bg-white/15 px-3 py-2 text-xs font-extrabold uppercase tracking-wider hover:bg-white/25"
        >
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">{t('learn.guidebook')}</span>
        </Link>
      </div>

      <ol className="flex flex-col items-center gap-7 py-10">
        {steps.map((step, index) => (
          <PathNode key={step.id} step={step} unitId={unit.id} index={index} />
        ))}
      </ol>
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
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Reminder so demo mode is never left on by accident */}
      {unlockAll && (
        <p className="rounded-xl bg-xp/15 px-4 py-2 text-sm font-semibold text-xp-dark dark:text-xp">
          {t('profile.demo.banner')}{' '}
          <Link to="/profile" className="underline">
            {t('profile.demo.turnOff')}
          </Link>
        </p>
      )}
      <TrackCard track={track} selectedId={trackId} onSelect={selectTrack} />
      {track.units.map((unit) => (
        <UnitSection key={unit.id} unit={unit} />
      ))}
    </div>
  )
}
