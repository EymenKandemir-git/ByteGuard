// /practice/exam        a timed practice exam with a score per unit (blueprint #68)
// /placement/:trackId   an adaptive placement test (blueprint #4)
import { Check, ClipboardCheck, Clock, Compass, X } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { rule } from '../admin/store.js'
import Mascot from '../components/Mascot.jsx'
import QuizRunner, { QuestionView, QuizTopBar, choicesOf } from '../components/lesson/QuizRunner.jsx'
import { correctAnswerText } from '../components/lesson/Exercises.jsx'
import { primaryButton, secondaryButton } from '../components/ui.jsx'
import { quizQuestions } from '../content/index.js'
import { TRACKS, findUnit, stepKey, visibleUnits } from '../data/units.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { CHECKPOINT_PASS, dayKey, useProgress } from '../progress.jsx'

const EXAM_SIZE = rule('examSize')
const EXAM_MINUTES = rule('examMinutes')

// The first line of a question, for the "review your answers" list.
const questionText = (item) => item.question ?? item.statement ?? item.sentence ?? item.prompt ?? item.story ?? ''

// A centred screen with Byte, a title, text and buttons.
function Screen({ mood = 'happy', title, text, children }) {
  return (
    <main id="main" className="mx-auto flex w-full max-w-xl flex-col items-center gap-4 px-6 py-12 text-center">
      <Mascot className="h-24 w-24 animate-float" mood={mood} />
      <h1 className="font-display text-2xl font-black">{title}</h1>
      {text && <p className="text-slate-600 dark:text-slate-400">{text}</p>}
      <div className="mt-2 flex w-full flex-col gap-3">{children}</div>
    </main>
  )
}

// ---------- Practice exam ----------
function ExamResults({ results, summary }) {
  const { t } = useI18n()
  const right = results.filter((r) => r.correct).length
  const score = Math.round((right / results.length) * 100)
  const passed = score >= CHECKPOINT_PASS

  // Score per unit (the unit is the first part of the question id).
  const perUnit = {}
  for (const { item, correct } of results) {
    const unitId = item.id.split('/')[0]
    perUnit[unitId] ??= { right: 0, total: 0 }
    perUnit[unitId].total++
    if (correct) perUnit[unitId].right++
  }
  const missed = results.filter((r) => !r.correct)

  return (
    <main id="main" className="mx-auto w-full max-w-2xl space-y-6 px-4 py-10">
      <div className="flex flex-col items-center gap-3 text-center">
        <Mascot className="h-24 w-24" mood={passed ? 'cheer' : 'thinking'} />
        <h1 className="font-display text-3xl font-black">{t(passed ? 'exam.passed' : 'exam.notYet')}</h1>
        <p className="font-display text-5xl font-black tabular-nums text-brand-dark dark:text-brand">{score}%</p>
        <p className="text-slate-600 dark:text-slate-400">{t('exam.resultText', { right, total: results.length, pass: CHECKPOINT_PASS })}</p>
        <p className="text-sm font-bold text-xp-dark dark:text-xp">+{summary.xpGained} XP</p>
        {summary.newBadges.map((id) => (
          <p key={id} className="rounded-xl bg-xp/15 px-3 py-2 text-sm font-bold text-xp-dark dark:text-xp">
            {t('lesson.badgeUnlocked', { badge: t(`profile.badges.${id}.title`) })}
          </p>
        ))}
      </div>

      {/* One meter per unit: right answers out of the unit's questions */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-card-dark">
        <h2 className="font-display text-lg font-black">{t('exam.perUnit')}</h2>
        <ul className="mt-4 space-y-3">
          {Object.entries(perUnit).map(([unitId, { right: ok, total }]) => {
            const percent = Math.round((ok / total) * 100)
            return (
              <li key={unitId}>
                <div className="mb-1 flex justify-between gap-2 text-sm">
                  <span className="font-semibold">{t(`learn.units.${unitId}.title`)}</span>
                  <span className="tabular-nums text-slate-600 dark:text-slate-400">
                    {ok}/{total} ({percent}%)
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700" aria-hidden="true">
                  <div className="h-full rounded-full bg-brand-dark dark:bg-brand" style={{ width: `${percent}%` }} />
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      {missed.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-card-dark">
          <h2 className="font-display text-lg font-black">{t('exam.reviewTitle', { n: missed.length })}</h2>
          <ol className="mt-3 space-y-3">
            {missed.map(({ item, timedOut }) => {
              const answer =
                correctAnswerText(item, choicesOf(item, t), t) ??
                (item.parts ?? []).filter((part) => part.bad).map((part) => part.text).join(' • ')
              return (
                <li key={item.id} className="rounded-xl bg-slate-50 p-3 text-sm dark:bg-midnight">
                  <p className="font-semibold">{questionText(item)}</p>
                  <p className="mt-1 text-success-dark dark:text-success">
                    <Check className="mr-1 inline h-4 w-4" aria-hidden="true" />
                    {answer}
                  </p>
                  {timedOut && <p className="mt-1 text-xs text-slate-500">{t('exam.timedOut')}</p>}
                  {item.explain && <p className="mt-1 text-slate-600 dark:text-slate-400">{item.explain}</p>}
                </li>
              )
            })}
          </ol>
        </section>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <Link to="/practice" className={`${primaryButton} flex-1`}>
          {t('lesson.continue')}
        </Link>
        <button type="button" onClick={() => window.location.reload()} className={`${secondaryButton} flex-1`}>
          {t('exam.again')}
        </button>
      </div>
    </main>
  )
}

export function ExamPage() {
  const { t, language } = useI18n()
  const navigate = useNavigate()
  const progress = useProgress()
  const [phase, setPhase] = useState('intro') // intro | running | done
  const [items, setItems] = useState([])
  const [results, setResults] = useState(null)
  const [summary, setSummary] = useState(null)

  // Units with at least one finished step (every unit in demo mode).
  const units = TRACKS.flatMap((track) => track.units).filter(
    (unit) => progress.unlockAll || unit.steps.some((step) => progress.completed.includes(stepKey(unit.id, step.id))),
  )

  function start() {
    setItems(quizQuestions(language, units.map((unit) => unit.id), EXAM_SIZE).items)
    setPhase('running')
  }

  function done(list) {
    const score = Math.round((list.filter((r) => r.correct).length / list.length) * 100)
    setSummary(
      progress.finishStep({
        key: null,
        type: 'practice',
        practice: true,
        answers: list.filter((r) => !r.timedOut).map((r) => ({ id: r.item.id, correct: r.correct })),
        examScore: score,
      }),
    )
    setResults(list)
    setPhase('done')
  }

  if (phase === 'done') return <ExamResults results={results} summary={summary} />
  if (phase === 'running') {
    return <QuizRunner items={items} timeLimit={EXAM_MINUTES * 60} onDone={done} onQuit={() => window.confirm(t('lesson.quitConfirm')) && navigate('/practice')} />
  }

  return (
    <Screen mood="thinking" title={t('exam.title')} text={units.length ? t('exam.intro', { n: EXAM_SIZE, minutes: EXAM_MINUTES, pass: CHECKPOINT_PASS }) : t('exam.needLesson')}>
      {units.length > 0 && (
        <ul className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4 text-left text-sm dark:border-slate-700 dark:bg-card-dark">
          <li className="flex gap-2">
            <Clock className="h-5 w-5 shrink-0 text-brand" aria-hidden="true" /> {t('exam.rule1', { minutes: EXAM_MINUTES })}
          </li>
          <li className="flex gap-2">
            <ClipboardCheck className="h-5 w-5 shrink-0 text-brand" aria-hidden="true" /> {t('exam.rule2')}
          </li>
          <li className="flex gap-2">
            <Compass className="h-5 w-5 shrink-0 text-brand" aria-hidden="true" /> {t('exam.units', { units: units.map((unit) => t(`learn.units.${unit.id}.title`)).join(', ') })}
          </li>
        </ul>
      )}
      {progress.bestExam > 0 && <p className="text-sm font-bold text-slate-600 dark:text-slate-400">{t('exam.best', { n: progress.bestExam })}</p>}
      {units.length > 0 && (
        <button type="button" onClick={start} className={primaryButton} autoFocus>
          {t('exam.start')}
        </button>
      )}
      <Link to="/practice" className={secondaryButton}>
        {t('exam.back')}
      </Link>
    </Screen>
  )
}

// ---------- Placement test ----------
// Goes through the track's units in order. Each unit asks 2 questions:
// both right = you know it; one right = a 3rd question decides; none = stop here.
const PER_UNIT = 3

function PlacementTest({ track }) {
  const { t, language } = useI18n()
  const navigate = useNavigate()
  const progress = useProgress()
  const units = visibleUnits(track)

  const [phase, setPhase] = useState('intro') // intro | running | done
  const [unitIndex, setUnitIndex] = useState(0)
  const [batch, setBatch] = useState([]) // the current unit's questions
  const [unitResults, setUnitResults] = useState([]) // true/false for the current unit
  const [passed, setPassed] = useState(0) // units known
  const [answers, setAnswers] = useState([])
  const [asked, setAsked] = useState(0)

  function loadUnit(index) {
    setUnitIndex(index)
    setBatch(quizQuestions(language, [units[index].id], PER_UNIT).items)
    setUnitResults([])
  }

  function start() {
    loadUnit(0)
    setPhase('running')
  }

  function end(knownUnits, allAnswers) {
    setPassed(knownUnits)
    if (knownUnits > 0) {
      const last = units[knownUnits - 1]
      progress.finishStep({ key: stepKey(last.id, 'checkpoint'), type: 'checkpoint', testOut: last.id, answers: allAnswers })
    }
    // After finishStep: it saves a whole new state, which would undo an earlier update.
    progress.update({ placementDone: true })
    setPhase('done')
  }

  function answer({ correct }) {
    const item = batch[unitResults.length]
    const results = [...unitResults, correct]
    const allAnswers = [...answers, { id: item.id, correct }]
    setAnswers(allAnswers)
    setAsked((n) => n + 1)
    const right = results.filter(Boolean).length
    const wrong = results.length - right
    const knowsIt = right >= 2
    const doesNot = wrong >= 2 || results.length >= batch.length
    if (knowsIt) {
      if (unitIndex + 1 >= units.length) end(units.length, allAnswers)
      else loadUnit(unitIndex + 1)
    } else if (doesNot) {
      end(unitIndex, allAnswers)
    } else {
      setUnitResults(results)
    }
  }

  if (phase === 'intro') {
    return (
      <Screen mood="thinking" title={t('placement.title')} text={t('placement.intro', { track: t(`learn.tracks.${track.id}.title`) })}>
        <button type="button" onClick={start} className={primaryButton} autoFocus>
          {t('placement.start')}
        </button>
        <Link to="/learn" className={secondaryButton}>
          {t('placement.skip')}
        </Link>
      </Screen>
    )
  }

  if (phase === 'done') {
    const next = units[passed] // the first unit still to learn
    return (
      <Screen mood={passed > 0 ? 'cheer' : 'happy'} title={t(passed > 0 ? 'placement.resultTitle' : 'placement.fromStart')} text={passed > 0 ? t('placement.resultText', { n: passed, questions: asked }) : t('placement.fromStartText')}>
        {passed > 0 && (
          <ul className="space-y-1.5 rounded-2xl border border-slate-200 bg-white p-4 text-left text-sm dark:border-slate-700 dark:bg-card-dark">
            {units.map((unit, i) => (
              <li key={unit.id} className="flex items-center gap-2">
                {i < passed ? <Check className="h-4 w-4 shrink-0 text-success" aria-hidden="true" /> : <X className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />}
                <span className={i < passed ? 'font-bold' : 'text-slate-500'}>{t(`learn.units.${unit.id}.title`)}</span>
                <span className="sr-only">{i < passed ? t('placement.skipped') : t('placement.toLearn')}</span>
              </li>
            ))}
          </ul>
        )}
        {next ? (
          <Link to={`/lesson/${next.id}/${next.steps[0].id}`} className={primaryButton} autoFocus>
            {t('placement.startAt', { unit: t(`learn.units.${next.id}.title`) })}
          </Link>
        ) : (
          <Link to="/learn" className={primaryButton} autoFocus>
            {t('placement.allKnown')}
          </Link>
        )}
        <Link to="/learn" className={secondaryButton}>
          {t('placement.seePath')}
        </Link>
      </Screen>
    )
  }

  const item = batch[unitResults.length]
  if (!item) {
    // A unit without suitable questions is skipped over.
    return (
      <Screen title={t('placement.title')}>
        <button type="button" className={primaryButton} onClick={() => (unitIndex + 1 >= units.length ? end(unitIndex, answers) : loadUnit(unitIndex + 1))}>
          {t('lesson.continue')}
        </button>
      </Screen>
    )
  }
  return (
    <div className="flex min-h-screen flex-col">
      <QuizTopBar percent={(unitIndex / units.length) * 100} onQuit={() => window.confirm(t('lesson.quitConfirm')) && navigate('/learn')} />
      <main id="main" className="mx-auto w-full max-w-2xl flex-1 px-4 pb-40 pt-8">
        <p className="mb-4 text-sm font-bold text-slate-500 dark:text-slate-400">{t('placement.unitLabel', { n: unitIndex + 1, total: units.length, unit: t(`learn.units.${units[unitIndex].id}.title`) })}</p>
        <div key={`${unitIndex}-${unitResults.length}`} className="animate-pop">
          <QuestionView item={item} onAnswer={answer} />
        </div>
      </main>
    </div>
  )
}

export function PlacementPage() {
  const { trackId } = useParams()
  const track = TRACKS.find((item) => item.id === trackId)
  if (!track || !findUnit(track.units[0].id)) return <Navigate to="/learn" replace />
  return <PlacementTest key={trackId} track={track} />
}

// ---------- Yearly refresher (curriculum §10) ----------
// 10 questions from the whole track. 80% or more renews the certificate's date.
const REFRESHER_SIZE = 10

function Refresher({ track }) {
  const { t, language } = useI18n()
  const navigate = useNavigate()
  const progress = useProgress()
  const [items] = useState(() => quizQuestions(language, visibleUnits(track).map((unit) => unit.id), REFRESHER_SIZE).items)
  const [result, setResult] = useState(null)

  function done(list) {
    const score = Math.round((list.filter((r) => r.correct).length / list.length) * 100)
    progress.finishStep({ key: null, type: 'practice', practice: true, answers: list.map((r) => ({ id: r.item.id, correct: r.correct })) })
    // After finishStep (which saves a whole new state), so this change is kept.
    if (score >= CHECKPOINT_PASS) progress.update({ refreshers: { ...progress.refreshers, [track.id]: dayKey() } })
    setResult(score)
  }

  if (result !== null) {
    const passed = result >= CHECKPOINT_PASS
    return (
      <Screen mood={passed ? 'cheer' : 'thinking'} title={t(passed ? 'refresher.passed' : 'refresher.failed', { n: result })} text={t(passed ? 'refresher.passedText' : 'refresher.failedText', { pass: CHECKPOINT_PASS })}>
        <Link to={`/certificate/${track.id}`} className={primaryButton}>{t('refresher.back')}</Link>
      </Screen>
    )
  }
  return <QuizRunner items={items} onDone={done} onQuit={() => window.confirm(t('lesson.quitConfirm')) && navigate(`/certificate/${track.id}`)} />
}

export function RefresherPage() {
  const { trackId } = useParams()
  const track = TRACKS.find((item) => item.id === trackId)
  if (!track) return <Navigate to="/profile" replace />
  return <Refresher key={trackId} track={track} />
}
