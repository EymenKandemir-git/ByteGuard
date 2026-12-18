// /puzzles/play/:topic  rated puzzles from one topic ("all" = every topic)
// /puzzles/rush         Puzzle Rush: as many as you can before time runs out, 3 strikes
//
// Each puzzle is a question from the pool, chosen close to the learner's rating.
// After answering, the rating moves up or down (shown as +12 / -8, like chess).
import { Check, Heart, Puzzle, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { rule } from '../admin/store.js'
import Mascot from '../components/Mascot.jsx'
import { ArrangeExercise, ChoiceExercise, InspectExercise, ScenarioExercise, SpotExercise, correctAnswerText, isCorrect, isReady } from '../components/lesson/Exercises.jsx'
import { CoachBubble } from '../components/lesson/LessonScene.jsx'
import { FinishScreen } from '../components/lesson/LessonPlayer.jsx'
import { choicesOf } from '../components/lesson/QuizRunner.jsx'
import { primaryButton, secondaryButton } from '../components/ui.jsx'
import { allTopics, pickPuzzle } from '../content/index.js'
import { themeOf } from '../data/unitThemes.js'
import { isUnitOn } from '../admin/store.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { useProgress } from '../progress.jsx'
import { useSettings } from '../settings.jsx'
import { play } from '../sound.js'

const RUSH_STRIKES = 3
const RUSH_START = 450 // Rush starts easy and gets harder with every solved puzzle
const RUSH_STEP = 60

// One puzzle on screen, with its feedback after "Check".
function PuzzleBoard({ puzzle, onChecked, revealed }) {
  const { t } = useI18n()
  const [value, setValue] = useState(null)
  const choices = choicesOf(puzzle.item, t)
  const props = { item: puzzle.item, value, onChange: setValue, revealed: Boolean(revealed), glossary: false }
  const ready = isReady(puzzle.item, value)

  const latest = useRef({})
  useEffect(() => {
    latest.current = { ready, value, choices, revealed }
  })
  function check() {
    const { ready: ok, value: answer, choices: list, revealed: done } = latest.current
    if (!ok || done) return
    onChecked(isCorrect(puzzle.item, answer, list), choices)
  }
  useEffect(() => {
    function onKey(event) {
      if (event.target.closest?.('input, textarea, select')) return
      const n = Number(event.key)
      const list = latest.current.choices
      if (!latest.current.revealed && list && n >= 1 && n <= list.length) setValue(n - 1)
      if (event.key === 'Enter' && !latest.current.revealed) {
        if (event.target.tagName === 'BUTTON' && event.target.dataset.footer !== 'true') return
        event.preventDefault()
        check()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      {['mc', 'fill', 'tf'].includes(puzzle.item.type) && <ChoiceExercise {...props} choices={choices} />}
      {puzzle.item.type === 'scenario' && <ScenarioExercise {...props} />}
      {(puzzle.item.type === 'build' || puzzle.item.type === 'order') && <ArrangeExercise {...props} />}
      {puzzle.item.type === 'inspect' && <InspectExercise {...props} />}
      {puzzle.item.type === 'spot' && <SpotExercise {...props} />}
      {!revealed && (
        <footer className="fixed inset-x-0 bottom-0 border-t-[1.5px] border-line bg-card">
          <div className="mx-auto flex max-w-2xl justify-end px-4 py-4">
            <button type="button" data-footer="true" disabled={!ready} onClick={check} className={`${primaryButton} w-full sm:w-56`}>
              {t('lesson.check')}
            </button>
          </div>
        </footer>
      )}
    </>
  )
}

// The bottom panel after answering: right/wrong, rating change, explanation.
function Feedback({ correct, delta, item, choices, onNext, onFinish, nextLabel }) {
  const { t } = useI18n()
  const right = correct ? null : correctAnswerText(item, choices, t)
  return (
    <footer className={`fixed inset-x-0 bottom-0 animate-slide-up border-t-[1.5px] ${correct ? 'border-xpbox-bd bg-xpbox-bg' : 'border-shield-bd bg-shield-bg'}`} aria-live="polite">
      <div className="mx-auto flex max-w-2xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center">
        <div className={`min-w-0 flex-1 ${correct ? 'text-success-dark dark:text-success' : 'text-alert'}`}>
          <p className="flex items-center gap-2 font-display text-xl font-extrabold">
            {correct ? <Check className="h-6 w-6" aria-hidden="true" /> : <X className="h-6 w-6" aria-hidden="true" />}
            {t(correct ? 'lesson.correct' : 'lesson.incorrect')}
            {delta !== undefined && (
              <span className={`rounded-full px-2.5 py-0.5 text-sm text-white ${delta >= 0 ? 'bg-success' : 'bg-alert'}`}>{delta >= 0 ? `+${delta}` : delta}</span>
            )}
          </p>
          {right && <p className="mt-1 text-sm font-bold">{t('lesson.correctAnswerIs', { answer: right })}</p>}
          {item.explain && <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">{item.explain}</p>}
        </div>
        <div className="flex gap-2 sm:w-72 sm:shrink-0">
          {onFinish && (
            <button type="button" onClick={onFinish} className={`${secondaryButton} flex-1`}>
              {t('puzzles.finish')}
            </button>
          )}
          <button type="button" onClick={onNext} className={`${primaryButton} flex-1`} autoFocus>
            {nextLabel}
          </button>
        </div>
      </div>
    </footer>
  )
}

function Header({ onQuit, children }) {
  const { t } = useI18n()
  return (
    <div className="mx-auto flex w-full max-w-2xl items-center gap-3 px-4 pt-5">
      <button type="button" onClick={onQuit} className="rounded-xl p-2 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800" aria-label={t('lesson.quit')} title={t('lesson.quit')}>
        <X className="h-6 w-6" />
      </button>
      {children}
    </div>
  )
}

// ---------- Rated puzzles ----------
function RatedPuzzles({ topic }) {
  const { t, language } = useI18n()
  const navigate = useNavigate()
  const progress = useProgress()
  const { sound } = useSettings()
  const topics = topic === 'all' ? allTopics().filter((id) => isUnitOn(id)) : [topic]
  const ratingNow = progress.puzzles?.ratings?.[topic] ?? rule('puzzleStart')

  const [puzzle, setPuzzle] = useState(() => pickPuzzle(language, topics, ratingNow, progress.puzzles?.recent))
  const [result, setResult] = useState(null) // { correct, delta, choices }
  const [count, setCount] = useState(0)
  const [answers, setAnswers] = useState([])
  const [summary, setSummary] = useState(null)
  const [seen, setSeen] = useState(() => (puzzle ? [puzzle.entry.id] : []))

  function checked(correct, choices) {
    play(correct ? 'correct' : 'wrong', sound)
    const { delta } = progress.recordPuzzle({ topic, id: puzzle.entry.id, rating: puzzle.entry.rating, correct })
    setResult({ correct, delta, choices })
    setAnswers((list) => [...list, { id: puzzle.entry.id, correct }])
  }

  function next() {
    const target = (progress.puzzles?.ratings?.[topic] ?? rule('puzzleStart'))
    const recent = [...seen, ...(progress.puzzles?.recent ?? [])]
    const nextPuzzle = pickPuzzle(language, topics, target, recent)
    setPuzzle(nextPuzzle)
    if (nextPuzzle) setSeen((list) => [nextPuzzle.entry.id, ...list])
    setResult(null)
    setCount((n) => n + 1)
  }

  function finish() {
    if (answers.length === 0 || !answers.some((a) => a.correct)) return navigate('/puzzles')
    setSummary(progress.finishStep({ key: null, type: 'practice', practice: true, answers }))
  }

  if (summary) {
    const right = answers.filter((a) => a.correct).length
    return <FinishScreen summary={summary} accuracy={Math.round((right / answers.length) * 100)} perfect={right === answers.length} practice exitTo="/puzzles" />
  }
  if (!puzzle) {
    return (
      <main id="main" className="mx-auto flex max-w-md flex-col items-center gap-4 px-6 py-16 text-center">
        <Mascot className="h-24 w-24" mood="thinking" />
        <h1 className="font-display text-2xl font-extrabold">{t('puzzles.emptyTitle')}</h1>
        <p className="text-muted">{t('puzzles.emptyText')}</p>
        <Link to="/puzzles" className={primaryButton}>{t('lesson.back')}</Link>
      </main>
    )
  }

  const theme = themeOf(puzzle.entry.unitId)
  const Icon = theme.icon
  const solved = answers.filter((a) => a.correct).length
  return (
    <div className="lesson-bg flex min-h-screen flex-col">
      <Header onQuit={finish}>
        <span className="flex flex-1 items-center gap-2 font-display font-extrabold">
          <Puzzle className="h-5 w-5 text-brand" aria-hidden="true" /> {topic === 'all' ? t('puzzles.mixed') : t(`learn.units.${topic}.title`)}
        </span>
        <span className="rounded-xl bg-brand/15 px-3 py-1 font-display font-extrabold tabular-nums text-brand-ink" title={t('puzzles.yourRating')}>
          {progress.puzzles?.ratings?.[topic] ?? rule('puzzleStart')}
        </span>
      </Header>
      <main id="main" className="mx-auto flex min-h-[calc(100dvh-12rem)] w-full max-w-2xl flex-1 flex-col gap-5 px-4 pb-56 pt-6">
        <div className={`flex items-center gap-2 text-sm font-extrabold ${theme.text}`}>
          <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${theme.solid} text-white`}>
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
          {t(`learn.units.${puzzle.entry.unitId}.title`)}
          <span className="ml-auto rounded-full bg-white px-2.5 py-0.5 text-xs text-slate-600 shadow-sm dark:bg-card-dark dark:text-slate-300">
            {t('puzzles.puzzleRating', { n: puzzle.entry.rating })}
          </span>
        </div>
        <div key={count} className="animate-pop">
          <PuzzleBoard puzzle={puzzle} onChecked={checked} revealed={result} />
        </div>
        <div className="mt-auto">
          <CoachBubble mood={result ? (result.correct ? 'proud' : 'worried') : 'thinking'}>
            {t('puzzles.sessionLine', { solved, total: answers.length })}
          </CoachBubble>
        </div>
      </main>
      {result && <Feedback correct={result.correct} delta={result.delta} item={puzzle.item} choices={result.choices} onNext={next} onFinish={finish} nextLabel={t('puzzles.next')} />}
    </div>
  )
}

export function PuzzlePlayPage() {
  const { topic } = useParams()
  if (topic !== 'all' && !allTopics().includes(topic)) return <Navigate to="/puzzles" replace />
  return <RatedPuzzles key={topic} topic={topic} />
}

// ---------- Puzzle Rush ----------
export function RushPage() {
  const { t, language } = useI18n()
  const navigate = useNavigate()
  const progress = useProgress()
  const { sound } = useSettings()
  const topics = allTopics().filter((id) => isUnitOn(id))
  const seconds = rule('rushSeconds')

  const [phase, setPhase] = useState('intro') // intro | play | done
  const [puzzle, setPuzzle] = useState(null)
  const [score, setScore] = useState(0)
  const [strikes, setStrikes] = useState(0)
  const [left, setLeft] = useState(seconds)
  const [result, setResult] = useState(null)
  const [seen, setSeen] = useState([])
  const [count, setCount] = useState(0)

  // The clock.
  useEffect(() => {
    if (phase !== 'play') return undefined
    const timer = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000)
    return () => clearInterval(timer)
  }, [phase])

  const [prevBest, setPrevBest] = useState(() => progress.puzzles?.rushBest ?? 0)
  const recorded = useRef(false)
  function end(finalScore) {
    recorded.current = true
    setPrevBest(progress.puzzles?.rushBest ?? 0)
    progress.recordRush(finalScore)
    if (finalScore > 0) progress.finishStep({ key: null, type: 'practice', practice: true })
    setPhase('done')
  }
  // Time is up: the game is over (saved once).
  const timeUp = phase === 'play' && left === 0
  useEffect(() => {
    if (timeUp && !recorded.current) {
      recorded.current = true
      progress.recordRush(score)
      if (score > 0) progress.finishStep({ key: null, type: 'practice', practice: true })
    }
  }, [timeUp, score]) // eslint-disable-line react-hooks/exhaustive-deps

  function load(nextScore, recent) {
    const p = pickPuzzle(language, topics, RUSH_START + nextScore * RUSH_STEP, recent)
    setPuzzle(p)
    if (p) setSeen([p.entry.id, ...recent])
    setResult(null)
    setCount((n) => n + 1)
  }

  function start() {
    recorded.current = false
    setScore(0)
    setStrikes(0)
    setLeft(seconds)
    setPhase('play')
    load(0, [])
  }

  function checked(correct, choices) {
    play(correct ? 'correct' : 'wrong', sound)
    if (correct) setScore((n) => n + 1)
    else setStrikes((n) => n + 1)
    setResult({ correct, choices })
  }

  function next() {
    if (strikes >= RUSH_STRIKES) return end(score)
    load(score, seen)
  }

  if (phase !== 'play' || timeUp) {
    const over = phase === 'done' || timeUp
    const best = progress.puzzles?.rushBest ?? 0
    return (
      <main id="main" className="mx-auto flex max-w-md flex-col items-center gap-4 px-6 py-16 text-center">
        <Mascot className="h-24 w-24" mood={over ? 'cheer' : 'wow'} />
        <h1 className="font-display text-2xl font-extrabold">{over ? t('puzzles.rushScore', { n: score }) : t('puzzles.rushTitle')}</h1>
        <p className="text-muted">
          {over ? (score > prevBest && score > 0 ? t('phishGame.newBest') : t('puzzles.rushBest', { n: best })) : t('puzzles.rushRules', { minutes: Math.round(seconds / 60), strikes: RUSH_STRIKES })}
        </p>
        <button type="button" onClick={start} className={`${primaryButton} w-full`} autoFocus>
          {over ? t('exam.again') : t('puzzles.rushStart')}
        </button>
        <Link to="/puzzles" className={`${secondaryButton} w-full`}>{t('lesson.back')}</Link>
      </main>
    )
  }

  return (
    <div className="lesson-bg flex min-h-screen flex-col">
      <Header onQuit={() => (window.confirm(t('lesson.quitConfirm')) ? navigate('/puzzles') : null)}>
        <span className="flex-1 font-display text-2xl font-extrabold tabular-nums" role="timer" aria-label={t('quiz.timeLeft', { time: `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` })}>
          {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
        </span>
        <span className="flex gap-0.5" aria-label={t('puzzles.livesLeft', { n: RUSH_STRIKES - strikes })}>
          {Array.from({ length: RUSH_STRIKES }, (_, i) => (
            <Heart key={i} className={`h-6 w-6 ${i < RUSH_STRIKES - strikes ? 'fill-alert text-alert' : 'text-slate-300 dark:text-slate-600'}`} aria-hidden="true" />
          ))}
        </span>
        <span className="rounded-xl bg-xp/20 px-3 py-1 font-display font-extrabold tabular-nums text-xp-dark dark:text-xp">{score}</span>
      </Header>
      <main id="main" className="mx-auto w-full max-w-2xl flex-1 px-4 pb-56 pt-6">
        {puzzle ? (
          <div key={count} className="animate-pop">
            <PuzzleBoard puzzle={puzzle} onChecked={checked} revealed={result} />
          </div>
        ) : (
          <p className="text-center text-slate-600">{t('puzzles.emptyText')}</p>
        )}
      </main>
      {result && <Feedback correct={result.correct} item={puzzle.item} choices={result.choices} onNext={next} nextLabel={strikes >= RUSH_STRIKES ? t('puzzles.seeScore') : t('puzzles.next')} />}
    </div>
  )
}
