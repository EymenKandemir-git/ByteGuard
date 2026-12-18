// /practice/phish-or-legit  a quick game: 10 messages, decide Phish or Legit.
// Relaxed mode has no timer; Speed round gives 60 seconds (the blueprint says
// timers must be optional). Keys: ← or P = Phish, → or L = Legit.
import { ArrowLeft, ArrowRight, Fish, Mail, MessageSquare, ShieldCheck, Timer, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import Mascot from '../components/Mascot.jsx'
import { FinishScreen } from '../components/lesson/LessonPlayer.jsx'
import { primaryButton, secondaryButton } from '../components/ui.jsx'
import { shuffle } from '../content/index.js'
import { usePhishMessages } from '../data/localized.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { useProgress } from '../progress.jsx'
import { useSettings } from '../settings.jsx'
import { play } from '../sound.js'

const ROUND_SIZE = 10
const SPEED_SECONDS = 60

export default function PhishOrLegitPage() {
  const { t } = useI18n()
  const navigate = useNavigate()
  const progress = useProgress()
  const { sound } = useSettings()

  const MESSAGES = usePhishMessages()
  const [mode, setMode] = useState(null) // null = start screen, 'relaxed' | 'speed'
  const [deck, setDeck] = useState([])
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [last, setLast] = useState(null) // { correct, message }
  const [secondsLeft, setSecondsLeft] = useState(SPEED_SECONDS)
  const [summary, setSummary] = useState(null)
  const [result, setResult] = useState(null)
  const answeredRef = useRef(0)

  function start(chosen) {
    setDeck(shuffle(MESSAGES).slice(0, ROUND_SIZE))
    setMode(chosen)
    setIndex(0)
    setScore(0)
    setLast(null)
    setSecondsLeft(SPEED_SECONDS)
    answeredRef.current = 0
  }

  function end(finalScore, answered) {
    const best = progress.bestPhish ?? 0
    // finishStep first: it saves a whole new copy of the progress, so an update() made before it would be lost.
    setSummary(progress.finishStep({ key: null, type: 'practice', practice: true, perfect: answered > 0 && finalScore === answered }))
    if (finalScore > best) progress.update({ bestPhish: finalScore })
    setResult({ score: finalScore, answered, best: Math.max(best, finalScore), newBest: finalScore > best })
  }

  function answer(saysPhish) {
    if (!mode || last || summary) return
    const message = deck[index]
    const correct = message.phish === saysPhish
    play(correct ? 'correct' : 'wrong', sound)
    const nextScore = score + (correct ? 1 : 0)
    setScore(nextScore)
    answeredRef.current += 1
    setLast({ correct, message })
  }

  function next() {
    setLast(null)
    if (index + 1 >= deck.length) end(score, answeredRef.current)
    else setIndex(index + 1)
  }

  // Speed round countdown.
  useEffect(() => {
    if (mode !== 'speed' || summary) return
    const timer = setTimeout(() => {
      if (secondsLeft <= 1) {
        setSecondsLeft(0)
        end(score, answeredRef.current)
      } else {
        setSecondsLeft((s) => s - 1)
      }
    }, 1000)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, secondsLeft, summary])

  // Keyboard: ←/P = phish, →/L = legit, Enter = next.
  const keys = useRef({})
  useEffect(() => {
    keys.current = { answer, next, last }
  })
  useEffect(() => {
    function onKey(event) {
      const { answer, next, last } = keys.current
      if (last && event.key === 'Enter') {
        if (event.target.tagName === 'BUTTON') return
        event.preventDefault()
        return next()
      }
      if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'p') answer(true)
      if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'l') answer(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  if (summary) {
    return (
      <div>
        <div className="mx-auto max-w-md px-6 pt-8 text-center">
          <p className="font-display text-xl font-extrabold">{t('phishGame.score', { score: result.score, total: result.answered })}</p>
          <p className="text-sm text-muted">{result.newBest ? t('phishGame.newBest') : t('phishGame.best', { n: result.best })}</p>
        </div>
        <FinishScreen summary={summary} accuracy={result.answered ? Math.round((result.score / result.answered) * 100) : 0} perfect={false} practice exitTo="/practice" />
      </div>
    )
  }

  // ---- Start screen ----
  if (!mode) {
    return (
      <main id="main" className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-5 px-6 text-center">
        <Mascot className="h-24 w-24" mood="thinking" />
        <h1 className="font-display text-3xl font-extrabold">{t('phishGame.title')}</h1>
        <p className="text-muted">{t('phishGame.intro', { n: ROUND_SIZE })}</p>
        {progress.bestPhish > 0 && <p className="text-sm font-bold text-xp-dark dark:text-xp">{t('phishGame.best', { n: progress.bestPhish })}</p>}
        <div className="flex w-full flex-col gap-3">
          <button type="button" className={`${primaryButton} w-full`} onClick={() => start('relaxed')}>
            <ShieldCheck className="h-4 w-4" aria-hidden="true" /> {t('phishGame.relaxed')}
          </button>
          <button type="button" className={`${secondaryButton} w-full`} onClick={() => start('speed')}>
            <Timer className="h-4 w-4" aria-hidden="true" /> {t('phishGame.speed', { s: SPEED_SECONDS })}
          </button>
          <button type="button" className="text-sm font-bold text-slate-500 hover:underline" onClick={() => navigate('/practice')}>
            {t('lesson.back')}
          </button>
        </div>
        <p className="text-xs text-slate-500">{t('phishGame.keys')}</p>
      </main>
    )
  }

  const message = deck[index]
  const Icon = message.kind === 'sms' ? MessageSquare : Mail

  return (
    <div className="flex min-h-screen flex-col">
      <div className="mx-auto flex w-full max-w-xl items-center gap-4 px-4 pt-5">
        <button type="button" onClick={() => navigate('/practice')} className="rounded-xl p-2 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800" aria-label={t('lesson.quit')}>
          <X className="h-6 w-6" />
        </button>
        <span className="flex-1 font-display font-extrabold">{t('phishGame.progress', { n: index + 1, total: deck.length })}</span>
        <span className="font-display font-extrabold text-success-dark dark:text-success">{t('phishGame.points', { n: score })}</span>
        {mode === 'speed' && (
          <span className={`flex items-center gap-1 font-display font-extrabold ${secondsLeft <= 10 ? 'animate-shake text-alert' : ''}`} aria-live="off">
            <Timer className="h-5 w-5" aria-hidden="true" /> {secondsLeft}s
          </span>
        )}
      </div>

      <main id="main" className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-4 py-8">
        {/* The message card */}
        <article key={index} className="animate-pop overflow-hidden rounded-2xl border-[1.5px] border-slate-300 bg-white shadow-lg dark:border-line-strong dark:bg-card-dark">
          <div className="flex items-center gap-1.5 bg-alert px-3 py-1 text-xs font-extrabold font-mono text-white">{t('exercise.simulation')}</div>
          <div className="p-5">
            <p className="flex items-center gap-2 text-sm text-muted">
              <Icon className="h-4 w-4" aria-hidden="true" /> {message.from}
            </p>
            <p className="mt-3 text-lg leading-relaxed">{message.text}</p>
          </div>
        </article>

        {last ? (
          <div className={`mt-5 animate-slide-up rounded-2xl p-4 ${last.correct ? 'bg-success/15 text-success-dark dark:text-success' : 'bg-alert/10 text-alert'}`} role="status">
            <p className="font-display text-lg font-extrabold">
              {last.correct ? t('lesson.correct') : t('lesson.incorrect')} {t(last.message.phish ? 'phishGame.wasPhish' : 'phishGame.wasLegit')}
            </p>
            <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">{last.message.why}</p>
            <button type="button" className={`${primaryButton} mt-3 w-full`} onClick={next} autoFocus>
              {t('lesson.continue')}
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-3">
            <button type="button" onClick={() => answer(true)} className="btn-3d flex items-center justify-center gap-2 rounded-2xl border-alert bg-alert/90 px-4 py-4 font-display text-lg font-extrabold text-white">
              <ArrowLeft className="h-5 w-5" aria-hidden="true" /> <Fish className="h-5 w-5" aria-hidden="true" /> {t('phishGame.phish')}
            </button>
            <button type="button" onClick={() => answer(false)} className="btn-3d flex items-center justify-center gap-2 rounded-2xl border-success-dark bg-success px-4 py-4 font-display text-lg font-extrabold text-white">
              {t('phishGame.legit')} <ShieldCheck className="h-5 w-5" aria-hidden="true" /> <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        )}
      </main>
    </div>
  )
}
