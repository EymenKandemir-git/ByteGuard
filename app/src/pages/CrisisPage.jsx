// /crisis  The daily "Zero-Day" crisis: a short incident story in three decisions.
// Everyone gets the same story on the same day, and only the first try counts.
// With the server, the result is compared with everyone else who played today.
import { Clock, ShieldAlert, Siren, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../auth/api.js'
import { Card, PageHeader, ProgressBar, monoTag, primaryButton, secondaryButton } from '../components/ui.jsx'
import { API_ENABLED } from '../config.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { PRACTICE_XP, dayKey, useProgress } from '../progress.jsx'
import { useSettings } from '../settings.jsx'
import { crisisFor, pick, scoreCrisis } from '../shared/crisis.js'
import { play } from '../sound.js'

// Time left until midnight (the next crisis), as "5 h 12 min".
function useTimeLeft() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000)
    return () => clearInterval(timer)
  }, [])
  const midnight = new Date(now)
  midnight.setHours(24, 0, 0, 0)
  const minutes = Math.max(0, Math.round((midnight - now) / 60_000))
  return { h: Math.floor(minutes / 60), m: minutes % 60 }
}

// The containment score as a word: 100 = contained, 0 = disaster.
const verdict = (score) => (score >= 80 ? 'contained' : score >= 50 ? 'partly' : 'spread')

export default function CrisisPage() {
  const { t, language, formatDate } = useI18n()
  const progress = useProgress()
  const { sound } = useSettings()
  const today = dayKey()
  const crisis = crisisFor(today)
  const doneToday = progress.crisisDay === today
  const timeLeft = useTimeLeft()

  const [playing, setPlaying] = useState(false)
  const [choices, setChoices] = useState([])
  const [picked, setPicked] = useState(null) // the option chosen at the current stage (shows its explanation)
  const [stats, setStats] = useState(null)

  // Today's numbers for everyone (only with the server).
  useEffect(() => {
    // (Right after playing, the answer to the POST below brings the numbers instead.)
    if (!API_ENABLED || !doneToday || stats || choices.length) return
    api(`/arena/crisis/stats?day=${today}`)
      .then(setStats)
      .catch(() => {})
  }, [doneToday, today, stats, choices.length])

  function choose(index) {
    if (picked !== null) return
    const option = crisis.stages[choices.length].options[index]
    play(option.points === 3 ? 'correct' : 'wrong', sound)
    setPicked(index)
  }

  function next() {
    const all = [...choices, picked]
    setPicked(null)
    if (all.length < crisis.stages.length) {
      setChoices(all)
      return
    }
    const score = scoreCrisis(crisis, all)
    // finishStep first: it saves a whole new copy of the progress, so an update() made before it would be lost.
    progress.finishStep({ key: null, type: 'practice', practice: true, perfect: score === 100 })
    progress.update({ crisisDay: today, crisisScore: score, crisisChoices: all })
    setChoices(all)
    setPlaying(false)
    if (API_ENABLED) {
      api('/arena/crisis/results', { method: 'POST', body: { day: today, choices: all } })
        .then(setStats)
        .catch(() => {})
    }
  }

  // ---------- Playing ----------
  if (playing) {
    const stageIndex = choices.length
    const stage = crisis.stages[stageIndex]
    const chosen = picked !== null ? stage.options[picked] : null
    return (
      <div className="page-focus space-y-5">
        <div className="flex items-center justify-between gap-3">
          <span className={monoTag}>
            <Siren className="h-3.5 w-3.5" aria-hidden="true" /> {t('crisis.stage', { n: stageIndex + 1, total: crisis.stages.length })}
          </span>
          <span className="text-sm font-bold text-muted">{pick(crisis.title, language)}</span>
        </div>
        <ProgressBar percent={(stageIndex / crisis.stages.length) * 100} label={t('crisis.title')} />
        {stageIndex === 0 && (
          <Card className="border-alert/50 bg-alert/5 p-5">
            <p className="leading-relaxed">{pick(crisis.intro, language)}</p>
          </Card>
        )}
        <h1 className="text-xl font-extrabold">{pick(stage.situation, language)}</h1>
        <div className="space-y-3">
          {stage.options.map((option, index) => {
            const isPicked = picked === index
            const tone =
              picked === null
                ? 'border-line-strong hover:border-brand hover:bg-hover'
                : isPicked
                  ? option.points === 3
                    ? 'border-success-dark bg-success/10'
                    : option.points === 1
                      ? 'border-xpbox-bd bg-xpbox-bg'
                      : 'border-alert bg-alert/10'
                  : 'border-line opacity-60'
            return (
              <button
                key={index}
                type="button"
                disabled={picked !== null}
                onClick={() => choose(index)}
                className={`w-full rounded-2xl border-[1.5px] bg-card p-4 text-left font-bold transition ${tone}`}
              >
                {pick(option.text, language)}
              </button>
            )
          })}
        </div>
        {chosen && (
          <div className="animate-slide-up rounded-2xl border-[1.5px] border-line bg-card p-4" role="status">
            <p className="font-extrabold">{t(`crisis.points.${chosen.points}`)}</p>
            <p className="mt-1 text-sm text-muted">{pick(chosen.why, language)}</p>
            <button type="button" className={`${primaryButton} mt-3 w-full`} onClick={next} autoFocus>
              {t(stageIndex + 1 < crisis.stages.length ? 'lesson.continue' : 'crisis.finish')}
            </button>
          </div>
        )}
      </div>
    )
  }

  // ---------- Start screen / today's result ----------
  const score = progress.crisisScore ?? 0
  return (
    <div className="page-focus space-y-6">
      <PageHeader icon={Siren} title={t('crisis.title')} intro={t('crisis.intro')} />

      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className={monoTag}>{t('crisis.today', { date: formatDate(today) })}</span>
          <span className="flex items-center gap-1 text-xs font-bold text-muted">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {t('crisis.next', timeLeft)}
          </span>
        </div>
        <h2 className="mt-3 flex items-center gap-2 text-xl font-extrabold">
          <ShieldAlert className="h-5 w-5 text-alert" aria-hidden="true" /> {pick(crisis.title, language)}
        </h2>

        {doneToday ? (
          <>
            <p className="mt-2 text-sm text-muted">{t(`crisis.verdict.${verdict(score)}`)}</p>
            <div className="mt-4">
              <div className="mb-1 flex justify-between text-sm font-bold">
                <span>{t('crisis.yourScore')}</span>
                <span className="font-mono">{score}/100</span>
              </div>
              <ProgressBar percent={score} label={t('crisis.yourScore')} />
            </div>
            {stats && stats.players > 0 && (
              <div className="mt-4 grid grid-cols-3 gap-2 text-center text-sm">
                <div className="rounded-xl border-[1.5px] border-line p-2">
                  <Users className="mx-auto h-4 w-4 text-muted" aria-hidden="true" />
                  <p className="font-mono text-lg font-extrabold">{stats.players}</p>
                  <p className="text-xs text-muted">{t('crisis.players')}</p>
                </div>
                <div className="rounded-xl border-[1.5px] border-line p-2">
                  <p className="font-mono text-lg font-extrabold">{stats.average}</p>
                  <p className="text-xs text-muted">{t('crisis.average')}</p>
                </div>
                <div className="rounded-xl border-[1.5px] border-line p-2">
                  <p className="font-mono text-lg font-extrabold">{stats.beat === null ? '—' : `${stats.beat}%`}</p>
                  <p className="text-xs text-muted">{t('crisis.beat')}</p>
                </div>
              </div>
            )}
            {!API_ENABLED && <p className="mt-3 text-xs text-muted">{t('crisis.offline')}</p>}
            <p className="mt-4 text-sm font-bold">{t('crisis.comeBack')}</p>
          </>
        ) : (
          <>
            <p className="mt-2 text-sm text-muted">{t('crisis.how', { n: crisis.stages.length, xp: PRACTICE_XP })}</p>
            <button type="button" className={`${primaryButton} mt-4 w-full`} onClick={() => setPlaying(true)}>
              <Siren className="h-4 w-4" aria-hidden="true" /> {t('crisis.start')}
            </button>
          </>
        )}
      </Card>

      <Link to="/practice" className={secondaryButton}>
        {t('lesson.back')}
      </Link>
    </div>
  )
}
