// /crisis  The daily "Zero-Day" crisis: a short incident story in three decisions.
// Everyone gets the same story on the same day, and only the first try counts.
// With the server, the result is compared with everyone else who played today.
// Below today's crisis: the learner's response record, the searchable/filterable
// archive of past incident scenarios (playable as practice drills), and a quick IR playbook.
import {
  ArrowLeft,
  Award,
  BookOpen,
  Bug,
  CheckCircle2,
  Clock,
  Cloud,
  Code2,
  Cpu,
  Database,
  FileWarning,
  KeyRound,
  Lightbulb,
  MailWarning,
  Network,
  Package,
  PhoneCall,
  Play,
  Radar,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Siren,
  Target,
  TriangleAlert,
  Usb,
  Users,
  Wifi,
  XCircle,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../auth/api.js'
import { Card, PageHeader, ProgressBar, monoTag, primaryButton, secondaryButton } from '../components/ui.jsx'
import { API_ENABLED } from '../config.js'
import { CRISIS_CATEGORIES } from '../data/crises.js'
import { useCrises } from '../data/localized.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { PRACTICE_XP, dayKey, useProgress } from '../progress.jsx'
import { useSettings } from '../settings.jsx'
import { crisisFor, pick, scoreCrisis } from '../shared/crisis.js'
import { play } from '../sound.js'

const CATEGORY_ICONS = {
  zeroday: Bug,
  malware: ShieldAlert,
  iam: KeyRound,
  cloud: Cloud,
  phishing: MailWarning,
  data: Database,
  supply: Package,
  network: Network,
  ai: Cpu,
  soc: Radar,
}

const CRISIS_ICONS = {
  ransom: ShieldAlert,
  phishwave: MailWarning,
  leak: FileWarning,
  wifi: Wifi,
  voice: PhoneCall,
  usb_drop: Usb,
  cloud_bucket: Cloud,
  supply_update: Package,
  admin_hijack: KeyRound,
  api_scrape: Code2,
}

function CrisisIcon({ item, className }) {
  const Icon = CRISIS_ICONS[item.id] ?? CATEGORY_ICONS[item.category] ?? ShieldAlert
  return <Icon className={className} aria-hidden="true" />
}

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

const scorePillClass = (score) =>
  score >= 80
    ? 'border-xpbox-bd bg-xpbox-bg text-xpbox-tx'
    : score >= 50
      ? 'border-streak-bd bg-streak-bg text-streak-tx'
      : 'border-shield-bd bg-shield-bg text-shield-tx'

// Stage-by-stage review of the decisions made in a finished crisis, plus its learning takeaway.
function DecisionDebrief({ crisis, choices, language, t }) {
  if (!Array.isArray(choices) || choices.length !== crisis.stages.length) return null
  const takeaway = pick(crisis.takeaway, language)
  return (
    <div className="mt-5 space-y-3 border-t border-line pt-4">
      <h3 className="text-xs font-extrabold uppercase tracking-wide text-muted">{t('crisis.debrief')}</h3>
      <ol className="space-y-2.5">
        {crisis.stages.map((stage, i) => {
          const chosen = stage.options[choices[i]]
          if (!chosen) return null
          const best = stage.options.find((opt) => opt.points === 3)
          const Icon = chosen.points === 3 ? CheckCircle2 : chosen.points === 1 ? TriangleAlert : XCircle
          const badgeTone =
            chosen.points === 3
              ? 'border-xpbox-bd bg-xpbox-bg text-xpbox-tx'
              : chosen.points === 1
                ? 'border-streak-bd bg-streak-bg text-streak-tx'
                : 'border-shield-bd bg-shield-bg text-shield-tx'
          return (
            <li key={i} className="rounded-xl border border-line bg-surface/60 p-3 text-sm">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="font-bold text-ink">
                  <span className="mr-1.5 font-mono text-xs text-muted">{i + 1}.</span>
                  {pick(stage.situation, language)}
                </p>
                <span className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold ${badgeTone}`}>
                  <Icon className="h-3 w-3" aria-hidden="true" />+{chosen.points}
                </span>
              </div>
              <p className="mt-1.5 font-semibold text-ink">{pick(chosen.text, language)}</p>
              <p className="mt-0.5 text-xs text-muted">{pick(chosen.why, language)}</p>
              {chosen.points < 3 && best && (
                <p className="mt-1.5 text-xs font-semibold text-brand-ink">
                  {t('crisis.bestMoveWas', { move: pick(best.text, language) })}
                </p>
              )}
            </li>
          )
        })}
      </ol>
      {takeaway && (
        <div className="flex items-start gap-2.5 rounded-xl border border-brand-border bg-brand-soft px-3.5 py-2.5 text-sm">
          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-brand-ink" aria-hidden="true" />
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wide text-brand-ink">{t('crisis.takeawayLabel')}</p>
            <p className="mt-0.5 leading-snug text-ink">{takeaway}</p>
          </div>
        </div>
      )}
    </div>
  )
}

export default function CrisisPage() {
  const { t, language, formatDate } = useI18n()
  const progress = useProgress()
  const { sound } = useSettings()
  const today = dayKey()
  const crises = useCrises()
  const todayBase = crisisFor(today)
  const crisis = crises.find((item) => item.id === todayBase.id) ?? todayBase
  const doneToday = progress.crisisDay === today
  const timeLeft = useTimeLeft()

  // activeRun: { crisisId, isDaily } while stepping through a crisis
  const [activeRun, setActiveRun] = useState(null)
  const [choices, setChoices] = useState([])
  const [picked, setPicked] = useState(null) // the option chosen at the current stage (shows its explanation)
  const [drillResult, setDrillResult] = useState(null) // { crisisId, choices, score } after finishing an archive drill
  const [stats, setStats] = useState(null)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')

  const activeCrisis = activeRun ? crises.find((item) => item.id === activeRun.crisisId) ?? null : null
  const drillCrisis = drillResult ? crises.find((item) => item.id === drillResult.crisisId) ?? null : null

  // Today's numbers for everyone (only with the server).
  useEffect(() => {
    // (Right after playing, the answer to the POST below brings the numbers instead.)
    if (!API_ENABLED || !doneToday || stats || activeRun) return
    api(`/arena/crisis/stats?day=${today}`)
      .then(setStats)
      .catch(() => {})
  }, [doneToday, today, stats, activeRun])

  function startRun(targetCrisis, isDaily) {
    setDrillResult(null)
    setChoices([])
    setPicked(null)
    setActiveRun({ crisisId: targetCrisis.id, isDaily })
  }

  function exitRun() {
    setActiveRun(null)
    setDrillResult(null)
    setChoices([])
    setPicked(null)
  }

  function choose(index) {
    if (picked !== null || !activeCrisis) return
    const option = activeCrisis.stages[choices.length].options[index]
    play(option.points === 3 ? 'correct' : 'wrong', sound)
    setPicked(index)
  }

  function next() {
    if (!activeRun || !activeCrisis) return
    const current = activeCrisis
    const { isDaily } = activeRun
    const all = [...choices, picked]
    setPicked(null)
    if (all.length < current.stages.length) {
      setChoices(all)
      return
    }
    const score = scoreCrisis(current, all)
    const prevBest = progress.crisisBest ?? {}
    const nextBest = { ...prevBest, [current.id]: Math.max(prevBest[current.id] ?? 0, score) }

    if (isDaily) {
      // finishStep first: it saves a whole new copy of the progress, so an update() made before it would be lost.
      progress.finishStep({ key: null, type: 'practice', practice: true, perfect: score === 100 })
      progress.update({ crisisDay: today, crisisScore: score, crisisChoices: all, crisisBest: nextBest })
      setChoices(all)
      setActiveRun(null)
      if (API_ENABLED) {
        api('/arena/crisis/results', { method: 'POST', body: { day: today, choices: all } })
          .then(setStats)
          .catch(() => {})
      }
    } else {
      progress.update({ crisisBest: nextBest })
      setActiveRun(null)
      setChoices([])
      setDrillResult({ crisisId: current.id, choices: all, score })
    }
  }

  // ---------- Playing (daily or archive practice drill) ----------
  if (activeRun && activeCrisis) {
    const current = activeCrisis
    const { isDaily } = activeRun
    const stageIndex = choices.length
    const stage = current.stages[stageIndex]
    const chosen = picked !== null ? stage.options[picked] : null
    return (
      <div className="page-focus space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {!isDaily && (
              <button type="button" onClick={exitRun} className={`${secondaryButton} px-3 py-1.5 text-xs`}>
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> {t('crisis.backToList')}
              </button>
            )}
            <span className={monoTag}>
              <Siren className="h-3.5 w-3.5" aria-hidden="true" /> {t('crisis.stage', { n: stageIndex + 1, total: current.stages.length })}
            </span>
            {!isDaily && (
              <span className="rounded-md border border-line-strong bg-surface px-2 py-0.5 font-mono text-[11px] font-bold text-muted">
                {t('crisis.practiceTag')}
              </span>
            )}
          </div>
          <span className="text-sm font-bold text-muted">{pick(current.title, language)}</span>
        </div>
        <ProgressBar percent={(stageIndex / current.stages.length) * 100} label={t('crisis.title')} />
        {stageIndex === 0 && (
          <Card className="border-alert/50 bg-alert/5 p-5">
            <p className="leading-relaxed">{pick(current.intro, language)}</p>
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
              {t(stageIndex + 1 < current.stages.length ? 'lesson.continue' : 'crisis.finish')}
            </button>
          </div>
        )}
      </div>
    )
  }

  // ---------- Archive practice drill debrief ----------
  if (drillResult && drillCrisis) {
    return (
      <div className="page-focus space-y-6">
        <PageHeader icon={Siren} title={t('crisis.title')} intro={t('crisis.practiceNote')} />
        <Card className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className={monoTag}>{t('crisis.practiceTag')}</span>
              {drillCrisis.category && (
                <span className="rounded-md border border-line bg-surface px-2 py-0.5 font-mono text-[11px] font-bold text-muted">
                  {t(`crisis.categories.${drillCrisis.category}`)}
                </span>
              )}
            </div>
            <span className={`rounded-md border px-2 py-0.5 font-mono text-xs font-bold ${scorePillClass(drillResult.score)}`}>
              {drillResult.score}/100
            </span>
          </div>
          <h2 className="mt-3 flex items-center gap-2 text-xl font-extrabold">
            <CrisisIcon item={drillCrisis} className="h-5 w-5 text-brand-ink" /> {pick(drillCrisis.title, language)}
          </h2>
          <p className="mt-2 text-sm text-muted">{t(`crisis.verdict.${verdict(drillResult.score)}`)}</p>
          <div className="mt-4">
            <div className="mb-1 flex justify-between text-sm font-bold">
              <span>{t('crisis.yourScore')}</span>
              <span className="font-mono">{drillResult.score}/100</span>
            </div>
            <ProgressBar percent={drillResult.score} label={t('crisis.yourScore')} />
          </div>
          <DecisionDebrief crisis={drillCrisis} choices={drillResult.choices} language={language} t={t} />
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" className={`${primaryButton} flex-1`} onClick={() => startRun(drillCrisis, false)}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> {t('crisis.tryAgain')}
            </button>
            <button type="button" className={`${secondaryButton} flex-1`} onClick={exitRun}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t('crisis.backToList')}
            </button>
          </div>
        </Card>
      </div>
    )
  }

  // ---------- Start screen / today's result + archive + playbook ----------
  const score = progress.crisisScore ?? 0

  // Merge saved per-scenario bests with today's completed score (for existing saves).
  const bestByScenario = { ...(progress.crisisBest ?? {}) }
  if (doneToday) bestByScenario[crisis.id] = Math.max(bestByScenario[crisis.id] ?? 0, score)
  const recordedScores = Object.values(bestByScenario)
  const playedCount = recordedScores.length
  const containedCount = recordedScores.filter((s) => s >= 80).length
  const avgScore = playedCount ? Math.round(recordedScores.reduce((sum, s) => sum + s, 0) / playedCount) : null
  const topScore = playedCount ? Math.max(...recordedScores) : null

  const allArchive = crises.filter((item) => item.id !== crisis.id)
  const q = query.trim().toLowerCase()
  const archive = allArchive
    .filter((item) => category === 'all' || item.category === category)
    .filter((item) => !q || `${pick(item.title, language)} ${pick(item.intro, language)} ${pick(item.takeaway, language)}`.toLowerCase().includes(q))

  return (
    <div className="page-focus space-y-6">
      <PageHeader icon={Siren} title={t('crisis.title')} intro={t('crisis.intro')} />

      {/* Section 001: Today's Zero-Day Crisis */}
      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className={monoTag}>{t('crisis.today', { date: formatDate(today) })}</span>
            {crisis.category && (
              <span className="rounded-md border border-line bg-surface px-2 py-0.5 font-mono text-[11px] font-bold text-muted">
                {t(`crisis.categories.${crisis.category}`)}
              </span>
            )}
          </div>
          <span className="flex items-center gap-1 text-xs font-bold text-muted">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {t('crisis.next', timeLeft)}
          </span>
        </div>
        <h2 className="mt-3 flex items-center gap-2 text-xl font-extrabold">
          <CrisisIcon item={crisis} className="h-5 w-5 text-alert" /> {pick(crisis.title, language)}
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
            <DecisionDebrief crisis={crisis} choices={progress.crisisChoices} language={language} t={t} />
            <p className="mt-4 text-sm font-bold">{t('crisis.comeBack')}</p>
          </>
        ) : (
          <>
            <p className="mt-3 rounded-xl border border-alert/30 bg-alert/5 px-3.5 py-2.5 text-sm leading-relaxed text-ink">
              {pick(crisis.intro, language)}
            </p>
            <p className="mt-3 text-sm text-muted">{t('crisis.how', { n: crisis.stages.length, xp: PRACTICE_XP })}</p>
            <button type="button" className={`${primaryButton} mt-4 w-full`} onClick={() => startRun(crisis, true)}>
              <Siren className="h-4 w-4" aria-hidden="true" /> {t('crisis.start')}
            </button>
          </>
        )}
      </Card>

      {/* Section 002: Your Response Record */}
      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-extrabold">
              <Award className="h-5 w-5 text-brand-ink" aria-hidden="true" /> {t('crisis.recordTitle')}
            </h2>
            <p className="mt-0.5 text-sm text-muted">{t('crisis.recordIntro')}</p>
          </div>
          <span className={monoTag}>
            {playedCount}/{crises.length}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-xl border border-line bg-surface/60 p-3 text-center">
            <p className="font-mono text-xl font-extrabold text-ink">
              {playedCount}/{crises.length}
            </p>
            <p className="mt-0.5 text-xs font-semibold text-muted">{t('crisis.scenariosDone')}</p>
          </div>
          <div className="rounded-xl border border-xpbox-bd bg-xpbox-bg p-3 text-center">
            <p className="font-mono text-xl font-extrabold text-xpbox-tx">{containedCount}</p>
            <p className="mt-0.5 text-xs font-semibold text-muted">{t('crisis.containedCount')}</p>
          </div>
          <div className="rounded-xl border border-line bg-surface/60 p-3 text-center">
            <p className="font-mono text-xl font-extrabold text-ink">{avgScore === null ? '—' : `${avgScore}%`}</p>
            <p className="mt-0.5 text-xs font-semibold text-muted">{t('crisis.avgScore')}</p>
          </div>
          <div className="rounded-xl border border-brand-border bg-brand-soft p-3 text-center">
            <p className="font-mono text-xl font-extrabold text-brand-ink">{topScore === null ? '—' : `${topScore}%`}</p>
            <p className="mt-0.5 text-xs font-semibold text-muted">{t('crisis.bestScore')}</p>
          </div>
        </div>

        <div className="mt-4">
          <ProgressBar percent={(playedCount / crises.length) * 100} label={t('crisis.scenariosDone')} />
        </div>
      </Card>

      {/* Section 003: Incident Archive (Practice Drills with search & category filters) */}
      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-extrabold">
              <Target className="h-5 w-5 text-brand-ink" aria-hidden="true" /> {t('crisis.archiveTitle')}
            </h2>
            <p className="mt-0.5 text-sm text-muted">{t('crisis.archiveIntro')}</p>
          </div>
          <span className={monoTag}>
            {archive.length}/{allArchive.length}
          </span>
        </div>

        <div className="mt-4 space-y-3">
          <label className="flex items-center gap-2 rounded-xl border-[1.5px] border-line-strong bg-surface px-3 py-2">
            <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
            <span className="sr-only">{t('crisis.searchArchive')}</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('crisis.searchArchive')}
              className="w-full bg-transparent text-sm outline-none"
            />
          </label>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('crisis.categoryFilter')}>
            {['all', ...CRISIS_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                aria-pressed={category === cat}
                className={`rounded-full border px-2.5 py-1 text-xs font-bold transition ${
                  category === cat
                    ? 'border-brand bg-brand text-on-brand'
                    : 'border-line bg-surface/60 text-muted hover:border-brand/50 hover:text-ink'
                }`}
              >
                {t(`crisis.categories.${cat}`)}
              </button>
            ))}
          </div>
        </div>

        {archive.length === 0 ? (
          <p className="mt-4 text-sm text-muted">{t('crisis.noArchiveResults')}</p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {archive.map((item) => {
              const best = bestByScenario[item.id]
              const played = best !== undefined
              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border-[1.5px] border-line bg-surface/50 p-4 transition hover:border-brand/50"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-brand-border bg-brand-soft text-brand-ink">
                        <CrisisIcon item={item} className="h-4 w-4" />
                      </span>
                      <div className="flex flex-wrap justify-end gap-1.5">
                        {item.category && (
                          <span className="rounded-md border border-line bg-card px-2 py-0.5 font-mono text-[10px] font-bold text-muted">
                            {t(`crisis.categories.${item.category}`)}
                          </span>
                        )}
                        {played ? (
                          <span className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold ${scorePillClass(best)}`}>
                            {t('crisis.bestTag', { score: best })}
                          </span>
                        ) : (
                          <span className="rounded-md border border-line bg-card px-2 py-0.5 font-mono text-[11px] font-bold text-muted">
                            {t('crisis.decisionsCount', { n: item.stages.length })}
                          </span>
                        )}
                      </div>
                    </div>
                    <h3 className="mt-2.5 font-extrabold leading-snug text-ink">{pick(item.title, language)}</h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">{pick(item.intro, language)}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => startRun(item, false)}
                    className={`${secondaryButton} w-full py-2 text-xs`}
                  >
                    {played ? <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
                    {t(played ? 'crisis.practiceReplay' : 'crisis.practiceStart')}
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </Card>

      {/* Section 004: Incident Response Playbook & Scoring */}
      <Card className="p-5">
        <h2 className="flex items-center gap-2 text-lg font-extrabold">
          <ShieldCheck className="h-5 w-5 text-brand-ink" aria-hidden="true" /> {t('crisis.playbookTitle')}
        </h2>

        <div className="mt-4 grid gap-5 md:grid-cols-2">
          <div className="space-y-2.5">
            <h3 className="text-xs font-extrabold uppercase tracking-wide text-muted">{t('crisis.scoringHeading')}</h3>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2 rounded-xl border border-xpbox-bd bg-xpbox-bg px-3 py-2 font-semibold text-xpbox-tx">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                {t('crisis.tier3')}
              </li>
              <li className="flex items-center gap-2 rounded-xl border border-streak-bd bg-streak-bg px-3 py-2 font-semibold text-streak-tx">
                <TriangleAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                {t('crisis.tier1')}
              </li>
              <li className="flex items-center gap-2 rounded-xl border border-shield-bd bg-shield-bg px-3 py-2 font-semibold text-shield-tx">
                <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                {t('crisis.tier0')}
              </li>
            </ul>
            <div className="flex flex-wrap gap-1.5 pt-1 font-mono text-[11px] font-bold">
              <span className="rounded-md border border-xpbox-bd bg-xpbox-bg px-2 py-0.5 text-xpbox-tx">
                {t('crisis.verdictContainedLabel')}
              </span>
              <span className="rounded-md border border-streak-bd bg-streak-bg px-2 py-0.5 text-streak-tx">
                {t('crisis.verdictPartlyLabel')}
              </span>
              <span className="rounded-md border border-shield-bd bg-shield-bg px-2 py-0.5 text-shield-tx">
                {t('crisis.verdictSpreadLabel')}
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-extrabold uppercase tracking-wide text-muted">{t('crisis.playbookHeading')}</h3>
            <ol className="space-y-2 text-sm">
              <li className="rounded-xl border border-line bg-surface/60 px-3 py-2">
                <p className="font-bold text-ink">{t('crisis.step1Title')}</p>
                <p className="mt-0.5 text-xs text-muted">{t('crisis.step1Text')}</p>
              </li>
              <li className="rounded-xl border border-line bg-surface/60 px-3 py-2">
                <p className="font-bold text-ink">{t('crisis.step2Title')}</p>
                <p className="mt-0.5 text-xs text-muted">{t('crisis.step2Text')}</p>
              </li>
              <li className="rounded-xl border border-line bg-surface/60 px-3 py-2">
                <p className="font-bold text-ink">{t('crisis.step3Title')}</p>
                <p className="mt-0.5 text-xs text-muted">{t('crisis.step3Text')}</p>
              </li>
            </ol>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2.5 border-t border-line pt-4">
          <Link to="/guidebook/incident" className={secondaryButton}>
            <BookOpen className="h-4 w-4 text-brand-ink" aria-hidden="true" /> {t('crisis.studyGuidebook')}
          </Link>
          <Link to="/threat" className={secondaryButton}>
            <Radar className="h-4 w-4 text-brand-ink" aria-hidden="true" /> {t('crisis.studyThreats')}
          </Link>
        </div>
      </Card>
    </div>
  )
}
