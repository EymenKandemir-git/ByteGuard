// /duels and /duels/:runId  Ghost duels: a "Phish or Legit?" race against the
// recorded run of another player (their "ghost"), shown as a second progress bar.
// /duels/:runId plays against one exact run: that is the "challenge a friend" link.
// Without the server (or before anyone else has played) the opponent is Byte's own ghost.
// The server checks every run again with shared/duel.js, so scores can't be faked.
import { Check, Copy, Ghost, Radio, Share2, Swords } from 'lucide-react'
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
import { DUEL_SIZE, botRun, compareRuns, duelDeck, newSeed, scoreDuel } from '../shared/duel.js'
import { play } from '../sound.js'

const MIN_GAP_MS = 300 // the server refuses answers closer together than this

// Finds an opponent: the challenged run, a random ghost, or Byte.
async function findOpponent(runId) {
  if (!API_ENABLED) return { ...botRun(newSeed()), kind: 'bot' }
  try {
    if (runId) {
      const { run } = await api(`/arena/duels/runs/${encodeURIComponent(runId)}`)
      return { ...run, kind: run.mine ? 'mine' : 'friend' }
    }
    const { ghost } = await api('/arena/duels/ghost')
    return ghost ? { ...ghost, kind: 'ghost' } : { ...botRun(newSeed()), kind: 'bot' }
  } catch (error) {
    if (runId && error.status === 404) return { kind: 'missing' }
    return { ...botRun(newSeed()), kind: 'bot' }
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
  const startRef = useRef(0)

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
    const timer = setInterval(() => setElapsed(performance.now() - startRef.current), 100)
    return () => clearInterval(timer)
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

  function start() {
    startRef.current = performance.now()
    setChoices([])
    setElapsed(0)
    setPhase('playing')
  }

  function answer(saysPhish) {
    const ms = Math.round(performance.now() - startRef.current)
    const previous = choices.at(-1)?.ms ?? 0
    if (ms < previous + MIN_GAP_MS) return // a double click
    const next = [...choices, { phish: saysPhish, ms }]
    const deck = duelDeck(opponent.seed)
    play(messages[deck[choices.length]].phish === saysPhish ? 'correct' : 'wrong', sound)
    setChoices(next)
    if (next.length === DUEL_SIZE) finish(next)
  }

  function finish(finalChoices) {
    const mine = scoreDuel(opponent.seed, finalChoices)
    const outcome = compareRuns(mine, opponent)
    const summary = progress.finishStep({ key: null, type: 'practice', practice: true, perfect: mine.score === DUEL_SIZE })
    setResult({ ...mine, outcome, xp: summary?.xpGained ?? PRACTICE_XP })
    setPhase('done')
    if (API_ENABLED) {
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

  const opponentName =
    opponent?.kind === 'bot' ? t('duels.byte') : opponent?.name && opponent.kind === 'friend' ? opponent.name : t('duels.ghost')

  // ---------- Loading / missing link ----------
  if (!opponent) {
    return (
      <div className="mx-auto max-w-2xl">
        <PageHeader icon={Swords} title={t('duels.title')} intro={t('duels.loading')} />
      </div>
    )
  }
  if (opponent.kind === 'missing') {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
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
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <PageHeader icon={Swords} title={t('duels.title')} intro={t('duels.intro', { n: DUEL_SIZE })} />
        <Card className="p-5">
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
          {opponent.kind === 'mine' && <p className="mt-3 text-sm text-muted">{t('duels.ownRun')}</p>}
          {opponent.kind === 'bot' && <p className="mt-3 text-sm text-muted">{t(API_ENABLED ? 'duels.noGhosts' : 'duels.offline')}</p>}
          <ul className="mt-4 space-y-1 text-sm text-muted">
            <li>• {t('duels.rule1')}</li>
            <li>• {t('duels.rule2')}</li>
            <li>• {t('duels.rule3', { xp: PRACTICE_XP })}</li>
          </ul>
          <button type="button" className={`${primaryButton} mt-5 w-full`} onClick={start}>
            <Swords className="h-4 w-4" aria-hidden="true" /> {t('duels.start')}
          </button>
        </Card>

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
      </div>
    )
  }

  // ---------- Playing ----------
  if (phase === 'playing') {
    return (
      <div className="mx-auto max-w-2xl space-y-5">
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
      </div>
    )
  }

  // ---------- Result ----------
  const outcomeKey = result.outcome > 0 ? 'win' : result.outcome < 0 ? 'lose' : 'draw'
  return (
    <div className="mx-auto max-w-2xl space-y-5">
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
