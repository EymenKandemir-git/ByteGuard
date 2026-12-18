// A quiz without feedback after each question: used by the placement test and
// the timed practice exam. Answers are only marked at the end.
//
// QuestionView shows one question with a "Next" button.
// QuizRunner plays a fixed list of questions, with an optional time limit.
//
// Keyboard: 1-9 picks an answer, Enter goes to the next question.
import { Clock, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import { primaryButton } from '../ui.jsx'
import { ArrangeExercise, ChoiceExercise, InspectExercise, ScenarioExercise, SpotExercise, isCorrect, isReady } from './Exercises.jsx'

// Match pairs give feedback while you tap, so they are left out of quizzes.
export const quizFriendly = (item) => item.type !== 'info' && item.type !== 'match'

// The buttons of a true/false question are made here, like in the lesson player.
export function choicesOf(item, t) {
  if (item.type === 'tf') {
    return [
      { text: t('lesson.trueLabel'), correct: item.answer === true },
      { text: t('lesson.falseLabel'), correct: item.answer === false },
    ]
  }
  return item.choices
}

export function QuestionView({ item, onAnswer, buttonLabel }) {
  const { t } = useI18n()
  const [value, setValue] = useState(null)
  const choices = choicesOf(item, t)
  const ready = isReady(item, value)

  const latest = useRef({})
  useEffect(() => {
    latest.current = { ready, value, choices }
  })

  function submit() {
    const { ready: ok, value: answer, choices: list } = latest.current
    if (!ok) return
    onAnswer({ correct: isCorrect(item, answer, list), value: answer })
  }

  // Number keys pick a choice; Enter submits.
  useEffect(() => {
    function onKey(event) {
      if (event.target.closest?.('input, textarea, select')) return
      if (event.key === 'Enter') {
        if (event.target.tagName === 'BUTTON' && event.target.dataset.footer !== 'true') return
        event.preventDefault()
        submit()
      }
      const n = Number(event.key)
      const list = latest.current.choices
      if (list && n >= 1 && n <= list.length) setValue(n - 1) // mc, fill, tf and scenario
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const props = { item, value, onChange: setValue, revealed: false, glossary: false }
  return (
    <>
      {['mc', 'fill', 'tf'].includes(item.type) && <ChoiceExercise {...props} choices={choices} />}
      {item.type === 'scenario' && <ScenarioExercise {...props} />}
      {(item.type === 'build' || item.type === 'order') && <ArrangeExercise {...props} />}
      {item.type === 'inspect' && <InspectExercise {...props} />}
      {item.type === 'spot' && <SpotExercise {...props} />}

      <footer className="fixed inset-x-0 bottom-0 border-t-[1.5px] border-line bg-card">
        <div className="mx-auto flex max-w-2xl justify-end px-4 py-4">
          <button type="button" onClick={submit} disabled={!ready} className={`${primaryButton} w-full sm:w-56`}>
            {buttonLabel ?? t('quiz.next')}
          </button>
        </div>
      </footer>
    </>
  )
}

// Seconds as "4:05".
const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

// The bar at the top: quit, progress, and the time left (if there is a limit).
export function QuizTopBar({ percent, secondsLeft, onQuit }) {
  const { t } = useI18n()
  const low = secondsLeft !== undefined && secondsLeft <= 60
  return (
    <div className="mx-auto flex w-full max-w-2xl items-center gap-4 px-4 pt-5">
      <button type="button" onClick={onQuit} className="rounded-xl p-2 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800" aria-label={t('lesson.quit')} title={t('lesson.quit')}>
        <X className="h-6 w-6" />
      </button>
      <div
        className="h-4 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"
        role="progressbar"
        aria-label={t('lesson.progress')}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(percent)}
      >
        <div className="h-full rounded-full bg-brand transition-all duration-500" style={{ width: `${percent}%` }} />
      </div>
      {secondsLeft !== undefined && (
        <span className={`flex items-center gap-1 font-display font-extrabold tabular-nums ${low ? 'text-alert' : 'text-muted'}`} role="timer" aria-label={t('quiz.timeLeft', { time: clock(secondsLeft) })}>
          <Clock className="h-5 w-5" aria-hidden="true" /> {clock(secondsLeft)}
        </span>
      )}
    </div>
  )
}

// Plays every item, then calls onDone([{ item, correct, value }]).
// With timeLimit (seconds), questions not reached in time count as wrong.
export default function QuizRunner({ items, timeLimit, onDone, onQuit }) {
  const [position, setPosition] = useState(0)
  const [results, setResults] = useState([])
  const [startedAt] = useState(() => Date.now())
  const [now, setNow] = useState(() => Date.now())

  const secondsLeft = timeLimit ? Math.max(0, timeLimit - Math.floor((now - startedAt) / 1000)) : undefined

  useEffect(() => {
    if (!timeLimit) return undefined
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [timeLimit])

  // Time is up: everything not answered counts as wrong.
  const finished = useRef(false)
  useEffect(() => {
    if (secondsLeft !== 0 || finished.current) return
    finished.current = true
    onDone([...results, ...items.slice(results.length).map((item) => ({ item, correct: false, value: null, timedOut: true }))])
  }, [secondsLeft, results, items, onDone])

  function answer(result) {
    const next = [...results, { item: items[position], ...result }]
    setResults(next)
    if (position + 1 >= items.length) {
      finished.current = true
      onDone(next)
    } else {
      setPosition(position + 1)
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <QuizTopBar percent={(results.length / items.length) * 100} secondsLeft={secondsLeft} onQuit={onQuit} />
      <main id="main" className="mx-auto w-full max-w-2xl flex-1 px-4 pb-40 pt-8">
        <div key={position} className="animate-pop">
          <QuestionView item={items[position]} onAnswer={answer} />
        </div>
      </main>
    </div>
  )
}
