// /live and /live/:code  Live 1v1 duels: race another learner who is online right now
// through the same 8 "Phish or Legit?" messages.
// The page keeps an "event stream" open to the server (EventSource): the server sends
// the whole duel state every time something changes (opponent found, opponent answered,
// result). Answers go to the server, which times them, so speed can't be faked.
// /live/<code> is a friend's invitation link: it joins their room at once.
import { Check, Copy, Radio, Search, Share2, Users, WifiOff } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { api } from '../auth/api.js'
import { AnswerButtons, DuelReview, MessageCard, RaceBars, ScoreBoxes } from '../components/DuelParts.jsx'
import Mascot from '../components/Mascot.jsx'
import { Card, PageHeader, monoTag, primaryButton, secondaryButton } from '../components/ui.jsx'
import { API_ENABLED } from '../config.js'
import { usePhishMessages } from '../data/localized.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { PRACTICE_XP, useProgress } from '../progress.jsx'
import { useSettings } from '../settings.jsx'
import { DUEL_SIZE, duelDeck } from '../shared/duel.js'
import { play } from '../sound.js'

const MIN_GAP_MS = 350 // the server refuses answers less than 0.3 s apart; keep a little margin
const QUEUE_HINT_S = 30 // after this long in the queue, suggest a ghost duel instead
const KNOWN_ERRORS = ['not_found', 'busy', 'own_room'] // explained by live.errors.<code>; anything else is "network"

export default function LivePage() {
  const { code } = useParams()
  const { t } = useI18n()
  const navigate = useNavigate()
  const progress = useProgress()
  const { sound } = useSettings()
  const messages = usePhishMessages()

  const [state, setState] = useState(null) // what the server last sent
  const [connection, setConnection] = useState('connecting') // connecting | open | lost
  const [error, setError] = useState(null)
  const [now, setNow] = useState(() => Date.now())
  const [local, setLocal] = useState({ id: null, choices: [] }) // my answers, shown before the server confirms them
  const [joinCode, setJoinCode] = useState('')
  const [copied, setCopied] = useState(false)
  const lastAnswer = useRef(0)
  const queue = useRef(Promise.resolve()) // answers are sent one after another, never overtaking each other
  const triedLink = useRef(false)

  function apply(snapshot) {
    // offset: the server's clock minus this computer's clock (the countdown uses the server's time)
    setState({ ...snapshot, offset: snapshot.serverNow - Date.now() })
  }

  // The event stream. The browser reconnects by itself if it drops.
  useEffect(() => {
    if (!API_ENABLED) return
    const source = new EventSource('/api/live/events')
    source.onmessage = (event) => {
      try {
        apply(JSON.parse(event.data))
        setConnection('open')
      } catch {
        // Ignore malformed SSE payload.
      }
    }
    source.onerror = () => setConnection('lost')
    return () => source.close()
  }, [])

  async function send(path, body = {}) {
    setError(null)
    try {
      apply(await api(`/live${path}`, { method: 'POST', body }))
      return true
    } catch (e) {
      setError(e.body?.error ?? 'network')
      return false
    }
  }

  // Opened from a friend's link: join their room once the stream is ready.
  useEffect(() => {
    // (A finished duel still on screen does not stop it.)
    const free = state?.status === 'idle' || (state?.status === 'match' && state.match.done)
    if (!code || triedLink.current || !free) return
    triedLink.current = true
    send(`/rooms/${encodeURIComponent(code)}/join`)
  }, [code, state?.status, state?.match?.done])

  const match = state?.status === 'match' ? state.match : null
  const ticking = Boolean(match && !match.done) || state?.status === 'queue'
  useEffect(() => {
    if (!ticking) return
    const timer = setInterval(() => setNow(Date.now()), 100)
    return () => clearInterval(timer)
  }, [ticking])

  // Practice XP once per finished duel (also after reloading the page).
  useEffect(() => {
    if (!match?.done) return
    const key = `live-xp-${match.id}`
    if (sessionStorage.getItem(key)) return
    sessionStorage.setItem(key, '1')
    progress.finishStep({ key: null, type: 'practice', practice: true, perfect: match.result.me.score === DUEL_SIZE })
    play(match.result.outcome > 0 ? 'complete' : 'wrong', sound)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [match?.done, match?.id])

  if (!API_ENABLED) {
    return (
      <div className="page-focus space-y-6">
        <PageHeader icon={Radio} title={t('live.title')} intro={t('live.offline')} />
        <Link to="/duels" className={primaryButton}>
          {t('duels.play')}
        </Link>
      </div>
    )
  }

  const serverNow = now + (state?.offset ?? 0)
  const errorBox = error && (
    <p className="rounded-xl border-[1.5px] border-alert/40 bg-alert/10 px-4 py-3 text-sm font-bold text-alert" role="alert">
      {t(`live.errors.${KNOWN_ERRORS.includes(error) ? error : 'network'}`)}
    </p>
  )
  const lostBox = connection === 'lost' && (
    <p className="flex items-center gap-2 rounded-xl border-[1.5px] border-xpbox-bd bg-xpbox-bg px-4 py-3 text-sm font-bold text-xpbox-tx" role="status">
      <WifiOff className="h-4 w-4" aria-hidden="true" /> {t('live.reconnecting')}
    </p>
  )

  // ---------- A duel (countdown, playing, waiting, result) ----------
  if (match) {
    const deck = duelDeck(match.seed)
    const choices = local.id === match.id && local.choices.length >= match.myChoices.length ? local.choices : match.myChoices
    const marks = choices.map((phish, i) => messages[deck[i]].phish === phish)
    const opponentName = match.opponent ?? t('live.opponent')

    function answer(phish) {
      const at = Date.now()
      if (choices.length >= DUEL_SIZE || at - lastAnswer.current < MIN_GAP_MS) return // (a double click)
      lastAnswer.current = at
      const index = choices.length
      play(messages[deck[index]].phish === phish ? 'correct' : 'wrong', sound)
      setLocal({ id: match.id, choices: [...choices, phish] })
      // Wait for the previous answer to arrive first. "Too fast" (the clocks differ a
      // little) is sent again a moment later; anything else means we are out of step,
      // so the page shows what the server has.
      queue.current = queue.current.then(async () => {
        for (let attempt = 0; attempt < 5; attempt++) {
          try {
            return apply(await api('/live/answer', { method: 'POST', body: { index, phish } }))
          } catch (e) {
            if (e.status !== 429) break
            await new Promise((resolve) => setTimeout(resolve, 300))
          }
        }
        setLocal({ id: null, choices: [] })
      })
    }

    if (match.done) {
      const { outcome, reason, me, them } = match.result
      const outcomeKey = outcome > 0 ? 'live.win' : outcome < 0 ? 'live.lose' : 'duels.draw'
      return (
        <div className="page-focus space-y-5">
          {errorBox}
          <Card className="p-6 text-center">
            <Mascot className="mx-auto h-20 w-20" mood={outcome >= 0 ? 'cheer' : 'thinking'} />
            <h1 className="mt-3 text-2xl font-extrabold">{t(outcomeKey, { name: opponentName })}</h1>
            {reason !== 'finished' && <p className="mt-1 text-sm text-muted">{t(`live.reason.${reason}${outcome > 0 ? 'Them' : 'Me'}`)}</p>}
            <ScoreBoxes me={me} them={them} opponentName={opponentName} />
            <p className="mt-3 text-sm font-bold text-brand-ink">+{PRACTICE_XP} XP</p>
          </Card>
          <DuelReview deck={deck} messages={messages} marks={marks} />
          <div className="flex flex-col gap-3 sm:flex-row">
            <button type="button" className={`${primaryButton} flex-1`} onClick={() => send(match.friend ? '/rooms' : '/queue')}>
              {t(match.friend ? 'live.newRoom' : 'live.again')}
            </button>
            <button type="button" className={`${secondaryButton} flex-1`} onClick={() => send('/leave').then(() => navigate('/duels'))}>
              {t('lesson.back')}
            </button>
          </div>
        </div>
      )
    }

    const header = (
      <div className="flex items-center justify-between gap-3">
        <h1 className="flex items-center gap-2 text-xl font-extrabold">
          <Radio className="h-5 w-5 text-alert" aria-hidden="true" /> {t('duels.versus', { name: opponentName })}
        </h1>
        {serverNow >= match.startAt && (
          <span className="font-mono text-sm font-bold text-muted" aria-live="off">
            {Math.max(0, Math.ceil((match.endsAt - serverNow) / 1000))}s
          </span>
        )}
      </div>
    )

    // "3, 2, 1"
    if (serverNow < match.startAt) {
      return (
        <div className="page-focus space-y-5">
          {header}
          {lostBox}
          <Card className="p-8 text-center">
            <p className="text-sm font-bold text-muted">{t('live.found')}</p>
            <p className="mt-2 font-mono text-6xl font-extrabold text-brand-ink" aria-live="polite">
              {Math.ceil((match.startAt - serverNow) / 1000)}
            </p>
            <p className="mt-2 text-sm text-muted">{t('live.rules', { n: DUEL_SIZE })}</p>
          </Card>
        </div>
      )
    }

    return (
      <div className="page-focus space-y-5">
        {header}
        {lostBox}
        <RaceBars mine={choices.length} theirs={match.theirs} opponentName={opponentName} />
        {choices.length < DUEL_SIZE ? (
          <>
            <MessageCard message={messages[deck[choices.length]]} index={choices.length} />
            <AnswerButtons onAnswer={answer} />
          </>
        ) : (
          <Card className="p-6 text-center">
            <p className="text-lg font-extrabold">{t('live.waiting')}</p>
            <p className="mt-1 text-sm text-muted">{t('live.waitingText', { n: match.theirs, total: DUEL_SIZE })}</p>
          </Card>
        )}
      </div>
    )
  }

  const online = state ? (
    <p className={monoTag}>
      <Users className="h-3.5 w-3.5" aria-hidden="true" /> {t('live.online', { n: state.online })}
    </p>
  ) : null

  // ---------- Waiting for a random opponent ----------
  if (state?.status === 'queue') {
    const waited = Math.max(0, Math.floor((serverNow - state.since) / 1000))
    return (
      <div className="page-focus space-y-5">
        <PageHeader icon={Radio} title={t('live.title')} />
        {lostBox}
        <Card className="p-6 text-center">
          <Search className="mx-auto h-8 w-8 animate-pulse text-brand-ink" aria-hidden="true" />
          <p className="mt-3 text-lg font-extrabold">{t('live.searching')}</p>
          <p className="font-mono text-sm text-muted">{waited}s</p>
          <div className="mt-3 flex justify-center">{online}</div>
          {waited >= QUEUE_HINT_S && (
            <p className="mt-4 text-sm text-muted">
              {t('live.quiet')}{' '}
              <Link to="/duels" className="font-bold text-brand-ink underline">
                {t('live.tryGhost')}
              </Link>
            </p>
          )}
          <button type="button" className={`${secondaryButton} mt-5`} onClick={() => send('/leave')}>
            {t('live.cancel')}
          </button>
        </Card>
      </div>
    )
  }

  // ---------- Waiting for a friend in a room ----------
  if (state?.status === 'room') {
    const link = `${location.origin}${location.pathname}#/live/${state.code}`
    async function share() {
      try {
        if (navigator.share) {
          await navigator.share({ title: t('live.title'), text: t('live.shareText'), url: link })
          return
        }
      } catch {
        return // the share window was closed
      }
      await navigator.clipboard?.writeText(link).catch(() => {})
      setCopied(true)
    }
    return (
      <div className="page-focus space-y-5">
        <PageHeader icon={Radio} title={t('live.title')} />
        {lostBox}
        <Card className="p-6">
          <h2 className="flex items-center gap-2 text-lg font-extrabold">
            <Share2 className="h-5 w-5 text-brand-ink" aria-hidden="true" /> {t('live.roomTitle')}
          </h2>
          <p className="mt-1 text-sm text-muted">{t('live.roomText')}</p>
          <p className="mt-4 text-center font-mono text-4xl font-extrabold tracking-[0.3em] text-brand-ink" aria-label={t('live.codeLabel', { code: state.code.split('').join(' ') })}>
            {state.code}
          </p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <input readOnly value={link} aria-label={t('live.roomTitle')} className="min-w-0 flex-1 rounded-xl border-[1.5px] border-line-strong bg-surface px-3 py-2 font-mono text-xs" onFocus={(e) => e.target.select()} />
            <button type="button" className={primaryButton} onClick={share}>
              {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
              {copied ? t('duels.copied') : t('duels.share')}
            </button>
          </div>
          <p className="mt-4 flex items-center justify-center gap-2 text-sm font-bold text-muted">
            <Search className="h-4 w-4 animate-pulse" aria-hidden="true" /> {t('live.waitingFriend')}
          </p>
          <div className="mt-4 text-center">
            <button type="button" className={secondaryButton} onClick={() => send('/leave')}>
              {t('live.cancel')}
            </button>
          </div>
        </Card>
      </div>
    )
  }

  // ---------- Start: find an opponent, or play a friend ----------
  return (
    <div className="page-focus space-y-5">
      <PageHeader icon={Radio} title={t('live.title')} intro={t('live.intro', { n: DUEL_SIZE })} />
      {lostBox}
      {errorBox}
      {!state ? (
        <p className="text-sm text-muted">{t('live.connecting')}</p>
      ) : (
        <>
          {online}
          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="flex flex-col gap-3 p-5">
              <h2 className="text-lg font-extrabold">{t('live.randomTitle')}</h2>
              <p className="flex-1 text-sm text-muted">{t('live.randomText')}</p>
              <button type="button" className={primaryButton} onClick={() => send('/queue')}>
                <Search className="h-4 w-4" aria-hidden="true" /> {t('live.find')}
              </button>
            </Card>
            <Card className="flex flex-col gap-3 p-5">
              <h2 className="text-lg font-extrabold">{t('live.friendTitle')}</h2>
              <p className="flex-1 text-sm text-muted">{t('live.friendText')}</p>
              <button type="button" className={primaryButton} onClick={() => send('/rooms')}>
                <Share2 className="h-4 w-4" aria-hidden="true" /> {t('live.makeRoom')}
              </button>
              <form
                className="flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault()
                  if (joinCode.trim()) send(`/rooms/${encodeURIComponent(joinCode.trim())}/join`)
                }}
              >
                <input
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase().slice(0, 6))}
                  placeholder={t('live.codePlaceholder')}
                  aria-label={t('live.codePlaceholder')}
                  autoComplete="off"
                  className="min-w-0 flex-1 rounded-xl border-[1.5px] border-line-strong bg-surface px-3 py-2 font-mono text-sm uppercase tracking-widest"
                />
                <button type="submit" className={secondaryButton}>
                  {t('live.join')}
                </button>
              </form>
            </Card>
          </div>
          <ul className="space-y-1 text-sm text-muted">
            <li>• {t('duels.rule1')}</li>
            <li>• {t('duels.rule2')}</li>
            <li>• {t('live.rule3')}</li>
            <li>• {t('duels.rule3', { xp: PRACTICE_XP })}</li>
          </ul>
        </>
      )}
    </div>
  )
}
