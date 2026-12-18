// /duels and /duels/:runId  Ghost duels: a "Phish or Legit?" race against the
// recorded run of another player (their "ghost"), shown as a second progress bar.
// /duels/:runId plays against one exact run: that is the "challenge a friend" link.
// Without the server (or before anyone else has played) the opponent is Byte's own ghost.
// The server checks every run again with shared/duel.js, so scores can't be faked.
import {
  Check,
  Copy,
  Flame,
  Gauge,
  Ghost,
  Keyboard,
  MailWarning,
  Play,
  Radio,
  RefreshCw,
  RotateCcw,
  Share2,
  ShieldAlert,
  Siren,
  Swords,
  Trophy,
  Zap,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { api } from '../auth/api.js'
import { AnswerButtons, DuelReview, MessageCard, RaceBars, ScoreBoxes, seconds } from '../components/DuelParts.jsx'
import Mascot from '../components/Mascot.jsx'
import { Card, PageHeader, monoTag, primaryButton, secondaryButton } from '../components/ui.jsx'
import { API_ENABLED } from '../config.js'
import { usePhishMessages } from '../data/localized.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { PRACTICE_XP, useProgress } from '../progress.jsx'
import { useSettings } from '../settings.jsx'
import { BOT_TIERS, DUEL_SIZE, botRun, compareRuns, duelDeck, newSeed, scoreDuel, tieredBotRun } from '../shared/duel.js'
import { play } from '../sound.js'

const MIN_GAP_MS = 300 // the server refuses answers closer together than this

const TIER_META = {
  rookie: { nameKey: 'duels.tierRookie', descKey: 'duels.tierDescRookie', tone: 'border-line bg-surface/60 text-ink' },
  standard: { nameKey: 'duels.tierStandard', descKey: 'duels.tierDescStandard', tone: 'border-brand-border bg-brand-soft text-brand-ink' },
  analyst: { nameKey: 'duels.tierAnalyst', descKey: 'duels.tierDescAnalyst', tone: 'border-streak-bd bg-streak-bg text-streak-tx' },
  sentinel: { nameKey: 'duels.tierSentinel', descKey: 'duels.tierDescSentinel', tone: 'border-shield-bd bg-shield-bg text-shield-tx' },
}

// Finds an opponent: the challenged run, a random ghost, or Byte.
async function findOpponent(runId) {
  if (!API_ENABLED) return { ...botRun(newSeed()), kind: 'bot', tier: 'standard' }
  try {
    if (runId) {
      const { run } = await api(`/arena/duels/runs/${encodeURIComponent(runId)}`)
      return { ...run, kind: run.mine ? 'mine' : 'friend' }
    }
    const { ghost } = await api('/arena/duels/ghost')
    return ghost ? { ...ghost, kind: 'ghost' } : { ...botRun(newSeed()), kind: 'bot', tier: 'standard' }
  } catch (error) {
    if (runId && error.status === 404) return { kind: 'missing' }
    return { ...botRun(newSeed()), kind: 'bot', tier: 'standard' }
  }
}

// A new link (/duels or /duels/<id>) starts a fresh duel, not the old result.
export default function DuelsPage() {
  const { runId } = useParams()
  return <Duel key={runId ?? 'random'} runId={runId} />
}

function Duel({ runId }) {
  const { t } = useI18n()
  const progress = useProgress()
  const { sound } = useSettings()
  const messages = usePhishMessages()

  const [opponent, setOpponent] = useState(null) // null while loading
  const [phase, setPhase] = useState('intro') // intro | playing | done
  const [choices, setChoices] = useState([])
  const [elapsed, setElapsed] = useState(0)
  const [result, setResult] = useState(null)
  const [shareId, setShareId] = useState(null)
  const [copied, setCopied] = useState(false)
  const [rerolling, setRerolling] = useState(false)
  const startRef = useRef(0)
  const answerRef = useRef(null)

  // Load the opponent.
  useEffect(() => {
    let live = true
    findOpponent(runId).then((found) => live && setOpponent(found))
    return () => {
      live = false
    }
  }, [runId])

  // The clock that moves the ghost forward.
  useEffect(() => {
    if (phase !== 'playing') return
    const timer = setInterval(() => setElapsed(Date.now() - startRef.current), 100)
    return () => clearInterval(timer)
  }, [phase])

  // Keyboard shortcuts during a live race: 1 / ArrowLeft = Phish, 2 / ArrowRight = Legit.
  useEffect(() => {
    if (phase !== 'playing') return
    function onKey(event) {
      if (event.target.closest?.('input, textarea, select')) return
      if (event.key === '1' || event.key === 'ArrowLeft') {
        event.preventDefault()
        answerRef.current?.(true)
      } else if (event.key === '2' || event.key === 'ArrowRight') {
        event.preventDefault()
        answerRef.current?.(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase])

  function restart(next) {
    setOpponent(next)
    setPhase('intro')
    setChoices([])
    setElapsed(0)
    setResult(null)
    setShareId(null)
    setCopied(false)
  }

  function start(customOpponent = null) {
    if (customOpponent) {
      setOpponent(customOpponent)
      setResult(null)
      setShareId(null)
      setCopied(false)
    }
    startRef.current = Date.now()
    setChoices([])
    setElapsed(0)
    setPhase('playing')
  }

  async function rerollOpponent() {
    if (rerolling) return
    setRerolling(true)
    const next = await findOpponent()
    setOpponent(next)
    setRerolling(false)
  }

  const opponentName =
    opponent?.kind === 'bot'
      ? opponent.tier && TIER_META[opponent.tier]
        ? t(TIER_META[opponent.tier].nameKey)
        : t('duels.byte')
      : opponent?.name && opponent.kind === 'friend'
        ? opponent.name
        : t('duels.ghost')

  function answer(saysPhish) {
    const now = Date.now()
    const ms = Math.round(now - startRef.current)
    const previous = choices.at(-1)?.ms ?? 0
    if (ms < previous + MIN_GAP_MS) return // a double click
    const next = [...choices, { phish: saysPhish, ms }]
    const deck = duelDeck(opponent.seed)
    play(messages[deck[choices.length]].phish === saysPhish ? 'correct' : 'wrong', sound)
    setChoices(next)
    if (next.length === DUEL_SIZE) finish(next)
  }

  useEffect(() => {
    answerRef.current = answer
  })

  function finish(finalChoices) {
    const scored = scoreDuel(opponent.seed, finalChoices)
    const deck = duelDeck(opponent.seed)
    const mine = scored ?? {
      score: finalChoices.filter((c, i) => messages[deck[i]].phish === c.phish).length,
      totalMs: finalChoices.at(-1)?.ms ?? 300_000,
    }
    const outcome = compareRuns(mine, opponent)
    const summary = progress.finishStep({ key: null, type: 'practice', practice: true, perfect: mine.score === DUEL_SIZE })

    // Record personal duel stats and latest 5 runs (after finishStep so nothing is overwritten).
    const prev = progress.duelStats ?? { played: 0, wins: 0, streak: 0, bestStreak: 0, bestScore: 0, bestMs: 0, totalMs: 0 }
    const won = outcome > 0
    const nextStreak = won ? (prev.streak ?? 0) + 1 : 0
    const betterBest =
      !prev.played ||
      mine.score > (prev.bestScore ?? 0) ||
      (mine.score === (prev.bestScore ?? 0) && mine.totalMs < (prev.bestMs || Number.POSITIVE_INFINITY))
    const nextStats = {
      played: (prev.played ?? 0) + 1,
      wins: (prev.wins ?? 0) + (won ? 1 : 0),
      streak: nextStreak,
      bestStreak: Math.max(prev.bestStreak ?? 0, nextStreak),
      bestScore: betterBest ? mine.score : prev.bestScore,
      bestMs: betterBest ? mine.totalMs : prev.bestMs,
      totalMs: (prev.totalMs ?? 0) + mine.totalMs,
    }
    const entry = {
      id: `${Date.now()}`,
      seed: opponent.seed,
      tier: opponent.tier ?? 'standard',
      opponent: opponentName,
      score: mine.score,
      totalMs: mine.totalMs,
      theirScore: opponent.score,
      theirMs: opponent.totalMs,
      outcome,
    }
    const nextHistory = [entry, ...(Array.isArray(progress.duelHistory) ? progress.duelHistory : [])].slice(0, 5)
    progress.update({ duelStats: nextStats, duelHistory: nextHistory })

    setResult({ ...mine, outcome, xp: summary?.xpGained ?? PRACTICE_XP })
    setPhase('done')
    if (API_ENABLED && scored) {
      api('/arena/duels/runs', { method: 'POST', body: { seed: opponent.seed, choices: finalChoices } })
        .then(({ id }) => setShareId(id))
        .catch(() => {}) // offline: the duel still counts here, only the link is missing
    }
  }

  const shareLink = shareId ? `${location.origin}${location.pathname}#/duels/${shareId}` : null

  async function share() {
    const text = t('duels.shareText', { score: result.score, total: DUEL_SIZE })
    try {
      if (navigator.share) {
        await navigator.share({ title: t('duels.title'), text, url: shareLink })
        return
      }
    } catch {
      return // the learner closed the share window
    }
    await navigator.clipboard?.writeText(shareLink).catch(() => {})
    setCopied(true)
  }

  // ---------- Loading / missing link ----------
  if (!opponent) {
    return (
      <div className="page-focus">
        <PageHeader icon={Swords} title={t('duels.title')} intro={t('duels.loading')} />
      </div>
    )
  }
  if (opponent.kind === 'missing') {
    return (
      <div className="page-focus space-y-6">
        <PageHeader icon={Swords} title={t('duels.title')} intro={t('duels.missing')} />
        <Link to="/duels" className={primaryButton}>
          {t('duels.findGhost')}
        </Link>
      </div>
    )
  }

  const deck = duelDeck(opponent.seed)
  const ghostDone = phase === 'done' ? DUEL_SIZE : opponent.choices.filter((c) => c.ms <= elapsed).length

  // ---------- Intro ----------
  if (phase === 'intro') {
    const duelStats = progress.duelStats ?? { played: 0, wins: 0, streak: 0, bestStreak: 0, bestScore: 0, bestMs: 0, totalMs: 0 }
    const duelHistory = Array.isArray(progress.duelHistory) ? progress.duelHistory : []
    const winRate = duelStats.played ? Math.round((duelStats.wins / duelStats.played) * 100) : 0
    const avgPerMsg = duelStats.played ? ((duelStats.totalMs / duelStats.played) / DUEL_SIZE / 1000).toFixed(1) : null

    return (
      <div className="page-focus space-y-6">
        <PageHeader icon={Swords} title={t('duels.title')} intro={t('duels.intro', { n: DUEL_SIZE })} />

        {/* Section 001: Active opponent & Start */}
        <Card className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {opponent.kind === 'bot' ? (
                <Mascot className="h-16 w-16 shrink-0" mood="thinking" />
              ) : (
                <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-[1.5px] border-brand-border bg-brand-soft text-brand-ink">
                  <Ghost className="h-8 w-8" aria-hidden="true" />
                </span>
              )}
              <div className="min-w-0">
                <p className={monoTag}>{t(`duels.kind.${opponent.kind}`)}</p>
                <h2 className="mt-1 text-lg font-extrabold">{t('duels.versus', { name: opponentName })}</h2>
                <p className="text-sm text-muted">
                  {t('duels.toBeat', { score: opponent.score, total: DUEL_SIZE, s: seconds(opponent.totalMs) })}
                </p>
              </div>
            </div>
            {!runId && (
              <button type="button" onClick={rerollOpponent} disabled={rerolling} className={`${secondaryButton} px-3 py-1.5 text-xs`}>
                <RefreshCw className={`h-3.5 w-3.5 ${rerolling ? 'animate-spin' : ''}`} aria-hidden="true" />
                {t('duels.reroll')}
              </button>
            )}
          </div>
          {opponent.kind === 'mine' && <p className="mt-3 text-sm text-muted">{t('duels.ownRun')}</p>}
          {opponent.kind === 'bot' && <p className="mt-3 text-sm text-muted">{t(API_ENABLED ? 'duels.noGhosts' : 'duels.offline')}</p>}
          <ul className="mt-4 space-y-1 text-sm text-muted">
            <li>• {t('duels.rule1')}</li>
            <li>• {t('duels.rule2')}</li>
            <li>• {t('duels.rule3', { xp: PRACTICE_XP })}</li>
          </ul>
          <button type="button" className={`${primaryButton} mt-5 w-full`} onClick={() => start()}>
            <Swords className="h-4 w-4" aria-hidden="true" /> {t('duels.start')}
          </button>
        </Card>

        {/* Section 002: Live Duel */}
        {API_ENABLED && (
          <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div className="flex items-center gap-3">
              <Radio className="h-6 w-6 text-alert" aria-hidden="true" />
              <div>
                <h2 className="font-extrabold">{t('live.title')}</h2>
                <p className="text-sm text-muted">{t('live.short')}</p>
              </div>
            </div>
            <Link to="/live" className={secondaryButton}>
              {t('live.play')}
            </Link>
          </Card>
        )}

        {/* Section 003: Your Duel Record & Recent Matches */}
        <Card className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-extrabold">
                <Trophy className="h-5 w-5 text-brand-ink" aria-hidden="true" /> {t('duels.recordTitle')}
              </h2>
              <p className="mt-0.5 text-sm text-muted">{t('duels.recordIntro')}</p>
            </div>
            {duelStats.played > 0 && <span className={monoTag}>{t('duels.winRate', { n: winRate })}</span>}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-xl border border-xpbox-bd bg-xpbox-bg p-3 text-center">
              <p className="font-mono text-xl font-extrabold text-xpbox-tx">
                {duelStats.wins}/{duelStats.played}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-muted">{t('duels.wins')}</p>
            </div>
            <div className="rounded-xl border border-streak-bd bg-streak-bg p-3 text-center">
              <p className="flex items-center justify-center gap-1 font-mono text-xl font-extrabold text-streak-tx">
                <Flame className="h-4 w-4" aria-hidden="true" /> {duelStats.streak}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-muted">{t('duels.winStreak')}</p>
            </div>
            <div className="rounded-xl border border-brand-border bg-brand-soft p-3 text-center">
              <p className="font-mono text-base font-extrabold text-brand-ink sm:text-lg">
                {duelStats.played ? `${duelStats.bestScore}/${DUEL_SIZE} · ${seconds(duelStats.bestMs)}s` : '—'}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-muted">{t('duels.bestRun')}</p>
            </div>
            <div className="rounded-xl border border-line bg-surface/60 p-3 text-center">
              <p className="font-mono text-xl font-extrabold text-ink">{avgPerMsg ? `${avgPerMsg}s` : '—'}</p>
              <p className="mt-0.5 text-xs font-semibold text-muted">{t('duels.avgSpeed')}</p>
            </div>
          </div>

          <div className="mt-4 border-t border-line pt-4">
            <h3 className="text-xs font-extrabold uppercase tracking-wide text-muted">{t('duels.recentTitle')}</h3>
            {duelHistory.length === 0 ? (
              <p className="mt-2 text-sm text-muted">{t('duels.noHistory')}</p>
            ) : (
              <ul className="mt-2.5 space-y-2">
                {duelHistory.map((item) => {
                  const badge =
                    item.outcome > 0
                      ? { label: t('duels.outcomeWin'), cls: 'border-xpbox-bd bg-xpbox-bg text-xpbox-tx' }
                      : item.outcome < 0
                        ? { label: t('duels.outcomeLose'), cls: 'border-shield-bd bg-shield-bg text-shield-tx' }
                        : { label: t('duels.outcomeDraw'), cls: 'border-streak-bd bg-streak-bg text-streak-tx' }
                  return (
                    <li
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface/50 px-3.5 py-2.5 text-sm"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className={`shrink-0 rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold ${badge.cls}`}>
                          {badge.label}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-bold text-ink">{t('duels.versus', { name: item.opponent })}</p>
                          <p className="font-mono text-xs text-muted">
                            {item.score}/{DUEL_SIZE} ({seconds(item.totalMs)}s) vs {item.theirScore}/{DUEL_SIZE} ({seconds(item.theirMs)}s)
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => start(tieredBotRun(item.seed, item.tier ?? 'standard'))}
                        className={`${secondaryButton} px-3 py-1.5 text-xs`}
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> {t('duels.rematchSeed')}
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </Card>

        {/* Section 004: Sparring Ghosts (playable difficulty tiers) */}
        <Card className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-extrabold">
                <Gauge className="h-5 w-5 text-brand-ink" aria-hidden="true" /> {t('duels.sparringTitle')}
              </h2>
              <p className="mt-0.5 text-sm text-muted">{t('duels.sparringIntro')}</p>
            </div>
            <span className={monoTag}>{BOT_TIERS.length}</span>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {BOT_TIERS.map((tier) => {
              const meta = TIER_META[tier.id]
              return (
                <div
                  key={tier.id}
                  className="flex items-center justify-between gap-3 rounded-xl border-[1.5px] border-line bg-surface/50 p-3.5 transition hover:border-brand/50"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-extrabold text-ink">{t(meta.nameKey)}</p>
                      <span className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold ${meta.tone}`}>
                        {tier.right}/{DUEL_SIZE}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-muted">{t(meta.descKey)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => start(tieredBotRun(newSeed(), tier.id))}
                    className={`${secondaryButton} shrink-0 px-3 py-2 text-xs`}
                  >
                    <Play className="h-3.5 w-3.5 text-brand-ink" aria-hidden="true" /> {t('duels.raceNow')}
                  </button>
                </div>
              )
            })}
          </div>
        </Card>

        {/* Section 005: Rapid Phish-Spotting Guide & Keyboard Shortcuts */}
        <Card className="p-5">
          <h2 className="flex items-center gap-2 text-lg font-extrabold">
            <Zap className="h-5 w-5 text-brand-ink" aria-hidden="true" /> {t('duels.guideTitle')}
          </h2>
          <p className="mt-0.5 text-sm text-muted">{t('duels.guideIntro')}</p>

          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="rounded-xl border border-line bg-surface/60 p-3">
                <p className="flex items-center gap-1.5 text-sm font-bold text-ink">
                  <ShieldAlert className="h-4 w-4 shrink-0 text-alert" aria-hidden="true" />
                  {t(`duels.tip${n}Title`)}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted">{t(`duels.tip${n}Text`)}</p>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className="flex items-center gap-1.5 text-muted">
                <Keyboard className="h-4 w-4 text-brand-ink" aria-hidden="true" /> {t('duels.shortcutsLabel')}:
              </span>
              <span className="rounded-md border border-shield-bd bg-shield-bg px-2 py-0.5 font-mono text-[11px] text-shield-tx">
                {t('duels.shortcutPhish')}
              </span>
              <span className="rounded-md border border-xpbox-bd bg-xpbox-bg px-2 py-0.5 font-mono text-[11px] text-xpbox-tx">
                {t('duels.shortcutLegit')}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link to="/practice/phish-or-legit" className={`${secondaryButton} px-3 py-1.5 text-xs`}>
                <MailWarning className="h-3.5 w-3.5 text-brand-ink" aria-hidden="true" /> {t('duels.practiceUntimed')}
              </Link>
              <Link to="/crisis" className={`${secondaryButton} px-3 py-1.5 text-xs`}>
                <Siren className="h-3.5 w-3.5 text-alert" aria-hidden="true" /> {t('duels.openCrisis')}
              </Link>
            </div>
          </div>
        </Card>
      </div>
    )
  }

  // ---------- Playing ----------
  if (phase === 'playing') {
    return (
      <div className="page-focus space-y-5">
        <div className="flex items-center justify-between">
          <h1 className="flex items-center gap-2 text-xl font-extrabold">
            <Swords className="h-5 w-5 text-brand-ink" aria-hidden="true" /> {t('duels.versus', { name: opponentName })}
          </h1>
          <span className="font-mono text-sm font-bold text-muted" aria-live="off">
            {seconds(elapsed)}s
          </span>
        </div>
        <RaceBars mine={choices.length} theirs={ghostDone} opponentName={opponentName} />
        <MessageCard message={messages[deck[choices.length]]} index={choices.length} />
        <AnswerButtons onAnswer={answer} />
        <p className="hidden items-center justify-center gap-3 text-xs font-mono text-muted sm:flex">
          <span>{t('duels.shortcutPhish')}</span>
          <span>•</span>
          <span>{t('duels.shortcutLegit')}</span>
        </p>
      </div>
    )
  }

  // ---------- Result ----------
  const outcomeKey = result.outcome > 0 ? 'win' : result.outcome < 0 ? 'lose' : 'draw'
  return (
    <div className="page-focus space-y-5">
      <Card className="p-6 text-center">
        <Mascot className="mx-auto h-20 w-20" mood={result.outcome >= 0 ? 'cheer' : 'thinking'} />
        <h1 className="mt-3 text-2xl font-extrabold">{t(`duels.${outcomeKey}`)}</h1>
        <ScoreBoxes me={result} them={opponent} opponentName={opponentName} />
        <p className="mt-3 text-sm font-bold text-brand-ink">+{result.xp} XP</p>
      </Card>

      {/* Challenge a friend */}
      {API_ENABLED && (
        <Card className="p-5">
          <h2 className="flex items-center gap-2 text-lg font-extrabold">
            <Share2 className="h-5 w-5 text-brand-ink" aria-hidden="true" /> {t('duels.challengeTitle')}
          </h2>
          <p className="mt-1 text-sm text-muted">{t('duels.challengeText')}</p>
          {shareLink ? (
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <input readOnly value={shareLink} aria-label={t('duels.challengeTitle')} className="min-w-0 flex-1 rounded-xl border-[1.5px] border-line-strong bg-surface px-3 py-2 font-mono text-xs" onFocus={(e) => e.target.select()} />
              <button type="button" className={primaryButton} onClick={share}>
                {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                {copied ? t('duels.copied') : t('duels.share')}
              </button>
            </div>
          ) : (
            <p className="mt-3 text-sm text-muted">{t('duels.saving')}</p>
          )}
        </Card>
      )}

      <DuelReview deck={deck} messages={messages} marks={result.marks} />

      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="button" className={`${primaryButton} flex-1`} onClick={() => (runId ? restart(opponent) : findOpponent().then(restart))}>
          {t(runId ? 'duels.rematch' : 'duels.next')}
        </button>
        <Link to="/practice" className={`${secondaryButton} flex-1`}>
          {t('lesson.back')}
        </Link>
      </div>
    </div>
  )
}
