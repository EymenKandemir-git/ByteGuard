// Plays a list of items (teaching cards and questions) one by one.
//
// The rules:
// - Wrong answer: lose a shield (not in practice, not with unlimited shields),
//   the question is saved for the Practice Hub, and it comes back at the end.
// - No shields left: the lesson stops (shields refill tomorrow, or in the shop).
// - Practice: no shields lost, right answers are removed from the mistakes list.
// - At the end, progress.finishStep() gives XP, streak, quest gems and badges.
//
// Keyboard: 1-9 picks an answer, Enter checks / continues.
import { Part } from '../../admin/Part.jsx'
import { Award, Check, Clock, Flag, Flame, Gem, Gift, Infinity as InfinityIcon, Lightbulb, Share2, Shield, X, Zap } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import { CHECKPOINT_PASS, MAX_SHIELDS, useProgress } from '../../progress.jsx'
import { addReport } from '../../reports.js'
import { useSettings } from '../../settings.jsx'
import { play } from '../../sound.js'
import Confetti from '../Confetti.jsx'
import GlossaryText from '../GlossaryText.jsx'
import Mascot from '../Mascot.jsx'
import { themeOf } from '../../data/unitThemes.js'
import { primaryButton as primary, secondaryButton as secondary } from '../ui.jsx'
import { CoachBubble, LessonSidebar, StepDots, lessonTerms } from './LessonScene.jsx'
import {
  ArrangeExercise,
  ChoiceExercise,
  InfoCard,
  InspectExercise,
  MatchExercise,
  ScenarioExercise,
  SpotExercise,
  correctAnswerText,
  isCorrect,
  isReady,
} from './Exercises.jsx'

// ---------- Small pieces ----------
// Full-width versions of the shared button styles.
const primaryButton = `${primary} w-full`
const secondaryButton = `${secondary} w-full`

export function TopBar({ percent, shields, practice, onQuit, combo = 0 }) {
  const { t } = useI18n()
  const { unlimitedShields } = useSettings()
  return (
    // A slim control bar like the Learn board's header: quit, progress, shields.
    <div className="sticky top-0 z-30 border-b-[1.5px] border-line bg-surface">
     <div className="mx-auto flex w-full max-w-5xl items-center gap-3 px-4 py-2.5">
      <button
        type="button"
        onClick={onQuit}
        className="grid h-8 w-8 shrink-0 place-items-center rounded-[9px] border-[1.5px] border-line-strong bg-card text-ink hover:border-muted hover:bg-hover"
        aria-label={t('lesson.quit')}
        title={t('lesson.quit')}
      >
        <X className="h-4 w-4" />
      </button>
      <span className="w-10 shrink-0 text-right font-mono text-xs font-bold text-brand-ink" aria-hidden="true">
        {Math.round(percent)}%
      </span>
      <div
        className="relative h-[7px] flex-1 overflow-hidden rounded-full bg-line"
        role="progressbar"
        aria-label={t('lesson.progress')}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(percent)}
      >
        <div
          className={`h-full rounded-full transition-all duration-500 ${combo >= 3 ? 'bg-xp' : 'bg-brand'}`}
          style={{ width: `${percent}%` }}
        />
      </div>
      {!practice && (
        // "key" restarts the shake animation every time the number changes
        <span key={shields} className="flex shrink-0 animate-shake items-center gap-1 rounded-lg border border-shield-bd bg-shield-bg px-2 py-1 font-mono text-xs font-bold text-shield-tx" title={t('stats.shields')}>
          <Shield className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true" />
          {unlimitedShields ? <InfinityIcon className="h-4 w-4" aria-label={t('settings.unlimitedShields')} /> : shields}
          <span className="sr-only">{t('stats.shields')}</span>
        </span>
      )}
     </div>
    </div>
  )
}

// A full-page message with the mascot (used for "out of shields" and "nothing here").
function MessageScreen({ title, text, mood = 'happy', children }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-6 py-16 text-center">
      <Mascot className="h-24 w-24" mood={mood} />
      <h1 className="font-display text-2xl font-extrabold">{title}</h1>
      {text && <p className="text-muted">{text}</p>}
      <div className="mt-2 flex w-full flex-col gap-3">{children}</div>
    </div>
  )
}

function ResultTile({ icon: Icon, label, value, tone }) {
  return (
    <div className={`flex animate-pop flex-col items-center gap-1 rounded-2xl border-[1.5px] p-3 ${tone}`}>
      <Icon className="h-6 w-6" aria-hidden="true" />
      <span className="font-display text-xl font-extrabold">{value}</span>
      <span className="text-xs font-bold">{label}</span>
    </div>
  )
}

// The daily goal as a ring that fills up.
function GoalRing({ value, goal }) {
  const { t } = useI18n()
  const percent = Math.min(1, value / goal)
  const radius = 28
  const circumference = 2 * Math.PI * radius
  return (
    <div className="flex w-full items-center gap-3 rounded-2xl border-[1.5px] border-xp/40 p-3 text-left">
      <svg viewBox="0 0 70 70" className="h-16 w-16 shrink-0 -rotate-90" aria-hidden="true">
        <circle cx="35" cy="35" r={radius} strokeWidth="8" className="fill-none stroke-slate-200 dark:stroke-slate-700" />
        <circle
          cx="35"
          cy="35"
          r={radius}
          strokeWidth="8"
          strokeLinecap="round"
          className="fill-none stroke-xp transition-all duration-1000"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - percent)}
        />
      </svg>
      <div>
        <p className="font-display font-extrabold">{percent >= 1 ? t('lesson.goalReached') : t('lesson.dailyGoal')}</p>
        <p className="text-sm text-muted">{t('lesson.goalProgress', { xp: Math.min(value, goal), goal })}</p>
      </div>
    </div>
  )
}

export function FinishScreen({ summary, accuracy, perfect, practice, exitTo, seconds }) {
  const { t } = useI18n()
  const { sound } = useSettings()
  useEffect(() => {
    play('complete', sound)
  }, [sound])
  const minutes = Math.floor((seconds ?? 0) / 60)
  const time = `${minutes}:${String((seconds ?? 0) % 60).padStart(2, '0')}`

  async function share() {
    try {
      await navigator.share({ title: 'ByteGuard', text: t('lesson.shareText', { streak: summary.streak }) })
    } catch {
      // The learner closed the share window: nothing to do.
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-5 px-6 py-10 text-center">
      <Confetti />
      <Mascot className="h-28 w-28 animate-bounce-in" mood="cheer" />
      <h1 className="font-display text-3xl font-extrabold text-brand-ink">
        {t(practice ? 'lesson.practiceCompleteTitle' : 'lesson.completeTitle')}
      </h1>
      {perfect && !practice && <p className="font-bold text-success-dark dark:text-success">{t('lesson.perfect')}</p>}

      <div className="grid w-full grid-cols-3 gap-3">
        <ResultTile icon={Zap} label={t('lesson.xpEarned')} value={`+${summary.xpGained}`} tone="border-brand/40 text-brand-ink" />
        <ResultTile icon={Award} label={t('lesson.accuracy')} value={`${accuracy}%`} tone="border-success/40 text-success-dark dark:text-success" />
        {seconds !== undefined ? (
          <ResultTile icon={Clock} label={t('lesson.time')} value={time} tone="border-sky-500/40 text-sky-700 dark:text-sky-400" />
        ) : (
          <ResultTile icon={Flame} label={t('stats.streak')} value={summary.streak} tone="border-xp/40 text-xp-dark dark:text-xp" />
        )}
      </div>

      {summary.streakExtended && (
        <p className="flex animate-bounce-in items-center gap-2 rounded-full bg-xp/15 px-4 py-2 font-display font-extrabold text-xp-dark dark:text-xp">
          <Flame className="h-5 w-5" fill="currentColor" aria-hidden="true" /> {t('lesson.streakUp', { n: summary.streak })}
        </p>
      )}

      <GoalRing value={summary.dayXp} goal={summary.dailyGoal} />

      {(summary.quests.length > 0 || summary.shieldEarned || summary.newBadges.length > 0 || summary.bonusXp > 0 || summary.unitChest) && (
        <ul className="w-full space-y-2 text-left">
          {summary.bonusXp > 0 && (
            <li className="flex items-center gap-2 rounded-xl bg-brand/10 px-3 py-2 text-sm font-bold text-brand-ink">
              <Zap className="h-4 w-4" aria-hidden="true" /> {t('lesson.perfectBonus', { n: summary.bonusXp })}
            </li>
          )}
          {summary.shieldEarned && (
            <li className="flex items-center gap-2 rounded-xl bg-alert/10 px-3 py-2 text-sm font-bold text-alert">
              <Shield className="h-4 w-4" aria-hidden="true" /> {t('lesson.shieldEarned')}
            </li>
          )}
          {summary.quests.map((quest) => (
            <li key={quest.id} className="flex items-center gap-2 rounded-xl bg-sky-500/10 px-3 py-2 text-sm font-bold text-sky-700 dark:text-sky-400">
              <Gem className="h-4 w-4 shrink-0" aria-hidden="true" />
              {t('lesson.questDone', { quest: t(`quests.${quest.id}`, { n: quest.goal }) })} ({t('rail.questReward', { n: quest.reward })})
            </li>
          ))}
          {summary.unitChest && (
            <li className="flex animate-bounce-in items-center gap-2 rounded-xl bg-lab/15 px-3 py-2 text-sm font-bold text-lab dark:text-violet-300">
              <Gift className="h-5 w-5 shrink-0" aria-hidden="true" />
              {t('lesson.unitChest', { unit: t(`learn.units.${summary.unitChest.unitId}.title`), n: summary.unitChest.gems })}
            </li>
          )}
          {summary.newBadges.map((id) => (
            <li key={id} className="flex animate-pop items-center gap-2 rounded-xl bg-xp/15 px-3 py-2 text-sm font-bold text-xp-dark dark:text-xp">
              <Award className="h-4 w-4 shrink-0" aria-hidden="true" /> {t('lesson.badgeUnlocked', { badge: t(`profile.badges.${id}.title`) })}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-2 flex w-full flex-col gap-3">
        <Link to={exitTo} className={primaryButton} autoFocus>
          {t('lesson.continue')}
        </Link>
        {typeof navigator.share === 'function' && (
          <button type="button" onClick={share} className={secondaryButton}>
            <Share2 className="h-4 w-4" aria-hidden="true" /> {t('lesson.share')}
          </button>
        )}
      </div>
    </div>
  )
}

// "Report a problem" window.
function ReportDialog({ itemId, onClose }) {
  const { t } = useI18n()
  const [reason, setReason] = useState('wrong')
  const [note, setNote] = useState('')
  const [sent, setSent] = useState(false)

  function send(event) {
    event.preventDefault()
    addReport({ itemId, reason, note })
    setSent(true)
    setTimeout(onClose, 1200)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="report-title">
      <form onSubmit={send} className="w-full max-w-sm animate-pop rounded-2xl bg-white p-5 shadow-2xl dark:bg-card-dark">
        <h2 id="report-title" className="font-display text-lg font-extrabold">{t('report.title')}</h2>
        {sent ? (
          <p className="mt-3 font-bold text-success-dark dark:text-success">{t('report.thanks')}</p>
        ) : (
          <>
            <div className="mt-3 space-y-2">
              {['wrong', 'unclear', 'typo', 'other'].map((id) => (
                <label key={id} className="flex cursor-pointer items-center gap-2 text-sm">
                  <input type="radio" name="reason" value={id} checked={reason === id} onChange={() => setReason(id)} className="accent-teal-500" />
                  {t(`report.reasons.${id}`)}
                </label>
              ))}
            </div>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t('report.note')}
              className="mt-3 w-full rounded-xl border-[1.5px] border-slate-300 bg-transparent p-2 text-sm dark:border-line-strong"
              rows={3}
              maxLength={500}
            />
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={onClose} className={`${secondary} flex-1`}>
                {t('report.cancel')}
              </button>
              <button type="submit" className={`${primary} flex-1`}>
                {t('report.send')}
              </button>
            </div>
          </>
        )}
      </form>
    </div>
  )
}

// ---------- The player ----------
// finish: { key, type, practice, testOut } passed to progress.finishStep at the end.
export default function LessonPlayer({ items: startItems, translated = true, finish, exitTo }) {
  const { t } = useI18n()
  const navigate = useNavigate()
  const progress = useProgress()
  const settings = useSettings()
  const practice = Boolean(finish.practice)
  const losesShields = !practice && !settings.unlimitedShields

  const [queue, setQueue] = useState(startItems) // grows when a question must be retried
  const [position, setPosition] = useState(0)
  const [answer, setAnswer] = useState(null)
  const [feedback, setFeedback] = useState(null) // null while answering, else { correct, choice }
  const [doneCount, setDoneCount] = useState(0)
  const [wrongIds, setWrongIds] = useState([])
  const [firstAnswers, setFirstAnswers] = useState([]) // [{ id, correct }] for review cards and skills
  const [combo, setCombo] = useState(0)
  const [bestCombo, setBestCombo] = useState(0)
  const [results, setResults] = useState({}) // queue position -> 'done' | 'wrong' (for the step dots)
  const [summary, setSummary] = useState(null)
  const [reporting, setReporting] = useState(false)
  const [hintLevel, setHintLevel] = useState(0) // 0 = none, 1 = clue shown, 2 = one wrong answer removed
  const [hintedIds, setHintedIds] = useState([])
  const [failed, setFailed] = useState(null) // checkpoint below the pass mark: the score
  const [startedAt] = useState(() => Date.now())
  const [seconds, setSeconds] = useState(0)

  // The latest values, for the keyboard listener below.
  const latest = useRef({})

  const item = queue[position]
  const total = startItems.length
  const questionCount = startItems.filter((entry) => entry.type !== 'info').length
  // Glossary underlines work in every language via localized glossary terms.
  const glossary = true
  const terms = useMemo(() => lessonTerms(startItems), [startItems])

  // The lesson's name and goal, shown at the top and in the side panel.
  const [keyUnit, keyStep] = (finish.key ?? '').split('/')
  const lessonTitle = practice
    ? t('lessonScene.practiceTitle')
    : finish.type === 'threat'
      ? t('nav.threat')
      : finish.testOut
        ? t('lessonScene.testOutTitle', { unit: t(`learn.units.${keyUnit}.title`) })
        : t(`learn.units.${keyUnit}.lessons.${keyStep}`)
  const lessonGoal = practice || finish.type === 'threat' ? t('lessonScene.practiceGoal') : t(`learn.units.${keyUnit}.description`)

  // True/false questions use the same buttons as multiple choice.
  const choices =
    item?.type === 'tf'
      ? [
          { text: t('lesson.trueLabel'), correct: item.answer === true },
          { text: t('lesson.falseLabel'), correct: item.answer === false },
        ]
      : item?.choices

  function recordFirstAnswer(correct) {
    const hinted = hintedIds.includes(item.id)
    setFirstAnswers((list) => (list.some((entry) => entry.id === item.id) ? list : [...list, { id: item.id, correct, hinted }]))
  }

  function recordWrong() {
    if (losesShields) progress.loseShield()
    progress.addMistake(item.id)
    setWrongIds((ids) => (ids.includes(item.id) ? ids : [...ids, item.id]))
    recordFirstAnswer(false)
    setCombo(0)
  }

  function recordRight() {
    setDoneCount((n) => n + 1)
    if (practice) progress.removeMistake(item.id)
    recordFirstAnswer(true)
    const nextCombo = combo + 1
    setCombo(nextCombo)
    setBestCombo((best) => Math.max(best, nextCombo))
    play(nextCombo >= 3 && nextCombo % 3 === 0 ? 'combo' : 'correct', settings.sound)
  }

  function check() {
    if (!isReady(item, answer) || feedback) return
    const correct = isCorrect(item, answer, choices)
    if (correct) {
      recordRight()
    } else {
      play('wrong', settings.sound)
      recordWrong()
      setQueue((list) => [...list, item]) // try again at the end
    }
    setResults((r) => ({ ...r, [position]: correct ? 'done' : 'wrong' }))
    setFeedback({ correct, choice: item.type === 'scenario' ? item.choices[answer] : null })
  }

  function next() {
    if (item.type === 'info') {
      setDoneCount((n) => n + 1)
      setResults((r) => ({ ...r, [position]: 'done' }))
    }
    if (position + 1 >= queue.length) {
      setSeconds(Math.round((Date.now() - startedAt) / 1000))
      // Curriculum rule: a checkpoint needs 80% of first answers right to pass.
      const score = questionCount ? Math.round(((questionCount - wrongIds.length) / questionCount) * 100) : 100
      if (finish.type === 'checkpoint' && score < CHECKPOINT_PASS) {
        setFailed(score)
        if (!finish.testOut) progress.recordCheckpointFail(keyUnit)
        return
      }
      setSummary(progress.finishStep({ ...finish, perfect: wrongIds.length === 0, answers: firstAnswers }))
      return
    }
    setPosition(position + 1)
    setAnswer(null)
    setFeedback(null)
    setHintLevel(0)
    setRemovedChoice(-1)
  }

  // Hint ladder: first a clue (if the question has one), then remove one wrong answer.
  const [removedChoice, setRemovedChoice] = useState(-1)
  const hintable = ['mc', 'fill', 'scenario'].includes(item?.type)
  const answerList = item?.type === 'scenario' ? item.choices : choices
  function takeHint() {
    const nextLevel = hintLevel === 0 && item.hint ? 1 : 2
    setHintLevel(nextLevel)
    setHintedIds((ids) => (ids.includes(item.id) ? ids : [...ids, item.id]))
    if (nextLevel >= 2 && hintable && removedChoice < 0 && Array.isArray(answerList)) {
      const idx = answerList.findIndex((choice, i) => !choice.correct && i !== answer)
      const picked = idx >= 0 ? idx : answerList.findIndex((choice) => !choice.correct)
      setRemovedChoice(picked)
      if (answer === picked) setAnswer(null)
    }
  }

  function quit() {
    if (doneCount === 0 || window.confirm(t('lesson.quitConfirm'))) navigate(exitTo)
  }

  // Keyboard shortcuts: Enter = check / continue, 1-9 = pick an answer or tile.
  useEffect(() => {
    latest.current = { item, feedback, answer, choices, summary, reporting, check, next }
  })
  useEffect(() => {
    function onKey(event) {
      const { item, feedback, answer, choices, summary, reporting, check, next } = latest.current
      if (!item || summary || reporting || event.target.closest?.('textarea, input, select')) return
      if (event.key === 'Enter') {
        // A focused button (other than our footer button) handles Enter by itself.
        if (event.target.tagName === 'BUTTON' && event.target.dataset.footer !== 'true') return
        event.preventDefault()
        if (item.type === 'info' || feedback) next()
        else check()
        return
      }
      const number = Number(event.key)
      if (feedback || !(number >= 1 && number <= 9)) return
      const index = number - 1
      if (['mc', 'fill', 'tf'].includes(item.type) && choices[index]) setAnswer(index)
      if (item.type === 'scenario' && item.choices[index]) setAnswer(index)
      if ((item.type === 'build' || item.type === 'order') && item.pool[index] && !(answer ?? []).includes(index)) {
        setAnswer([...(answer ?? []), index])
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // ---- Special screens ----
  if (total === 0) {
    return (
      <MessageScreen title={t('lesson.emptyTitle')} text={t('lesson.emptyText')} mood="thinking">
        <Link to={exitTo} className={primaryButton}>{t('lesson.back')}</Link>
      </MessageScreen>
    )
  }
  if (failed !== null) {
    return (
      <MessageScreen title={t('lesson.checkpointFailed')} text={t('lesson.checkpointFailedText', { score: failed, pass: CHECKPOINT_PASS })} mood="worried">
        {/* Curriculum: after two failed attempts, offer a remediation lesson first */}
        {(progress.checkpointFails?.[keyUnit] ?? 0) >= 2 && !finish.testOut && (
          <Link to={`/practice/session/fix-${keyUnit}`} className={primaryButton}>{t('lesson.remediation')}</Link>
        )}
        <button type="button" className={(progress.checkpointFails?.[keyUnit] ?? 0) >= 2 ? secondaryButton : primaryButton} onClick={() => window.location.reload()}>{t('lesson.tryAgain')}</button>
        <Link to="/practice" className={secondaryButton}>{t('lesson.goPracticeFirst')}</Link>
        <Link to="/learn" className={secondaryButton}>{t('lesson.backToLearn')}</Link>
      </MessageScreen>
    )
  }
  if (summary) {
    const accuracy = questionCount ? Math.round(((questionCount - wrongIds.length) / questionCount) * 100) : 100
    return <FinishScreen summary={summary} accuracy={accuracy} perfect={wrongIds.length === 0} practice={practice} exitTo={exitTo} seconds={seconds} />
  }
  if (losesShields && progress.shields === 0 && !feedback) {
    return (
      <MessageScreen title={t('lesson.outTitle')} text={t('lesson.outText', { max: MAX_SHIELDS })} mood="sad">
        <Link to="/practice" className={primaryButton}>{t('lesson.goPractice')}</Link>
        <Link to="/shop" className={secondaryButton}>{t('lesson.goShop')}</Link>
        <Link to="/learn" className={secondaryButton}>{t('lesson.backToLearn')}</Link>
      </MessageScreen>
    )
  }

  const exerciseProps = { item, value: answer, onChange: setAnswer, revealed: Boolean(feedback), glossary }
  const ready = isReady(item, answer)
  const rightAnswer = feedback && !feedback.correct ? correctAnswerText(item, choices, t) : null

  // What the coach (Byte) says: a tip before answering, praise or comfort after.
  const unitId = item.id.split('/')[0]
  const theme = themeOf(unitId)
  const UnitIcon = theme.icon
  let coachMood = 'happy'
  let coachText = t(`lessonScene.tips.${item.type}`)
  if (feedback?.correct) {
    coachMood = combo >= 3 ? 'cheer' : 'proud'
    coachText = combo >= 2 ? t('lessonScene.onFire', { n: combo }) : t('lessonScene.niceWork')
  } else if (feedback) {
    coachMood = 'worried'
    coachText = t('lessonScene.keepGoing')
  } else if (combo >= 2 && item.type !== 'info') {
    coachMood = 'cheer'
    coachText = t('lessonScene.streakTip', { n: combo })
  }
  const questionNumber = queue.slice(0, position + 1).filter((entry) => entry.type !== 'info').length
  const dotStates = queue.map((_, i) => results[i] ?? (i === position ? 'current' : 'todo'))
  const answeredCount = firstAnswers.length
  const rightCount = firstAnswers.filter((entry) => entry.correct).length

  // ---- The normal lesson screen ----
  return (
    <div className="lesson-bg flex min-h-screen flex-col">
      <TopBar percent={(doneCount / total) * 100} shields={progress.shields} practice={practice} onQuit={quit} combo={combo} />

      <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 pb-56 pt-5 lg:grid lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-8">
       <div className="mx-auto flex min-h-[calc(100dvh-17rem)] w-full max-w-2xl flex-col gap-6">
        {!translated && (
          <p className="rounded-xl bg-xp/15 px-4 py-2 text-sm font-semibold text-xp-dark dark:text-xp">
            {t('lesson.notTranslated')}
          </p>
        )}
        {/* Where we are: the unit, the lesson and the question number */}
        <div className="flex items-center gap-2 text-sm font-bold">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-[1.5px] border-brand-border bg-brand-soft text-brand-ink">
            <UnitIcon className="h-4 w-4" aria-hidden="true" />
          </span>
          <h1 className="truncate text-sm font-bold">{lessonTitle}</h1>
          {item.type !== 'info' && (
            <span className="ml-auto shrink-0 rounded-md border border-line bg-card px-2 py-0.5 font-mono text-[11px] font-bold text-muted">
              {position >= total ? t('lessonScene.retry') : t('lessonScene.questionOf', { n: questionNumber, total: questionCount })}
            </span>
          )}
        </div>
        {/* "key" makes React start each item fresh (no leftover selection) */}
        <div key={position} className="animate-pop">
          {item.type === 'info' && <InfoCard item={item} glossary={glossary} unitId={unitId} />}
          {item.type === 'match' && (
            <MatchExercise
              item={item}
              onTap={(kind) => play(kind === 'correct' ? 'tap' : 'wrong', settings.sound)}
              onWrong={recordWrong}
              onDone={(hadWrong) => {
                if (hadWrong) {
                  setDoneCount((n) => n + 1)
                  play('correct', settings.sound)
                } else {
                  recordRight()
                }
                setResults((r) => ({ ...r, [position]: hadWrong ? 'wrong' : 'done' }))
                setFeedback({ correct: true })
              }}
            />
          )}
          {['mc', 'fill', 'tf'].includes(item.type) && <ChoiceExercise {...exerciseProps} choices={choices} removed={removedChoice} />}
          {item.type === 'scenario' && <ScenarioExercise {...exerciseProps} removed={removedChoice} />}
          {(item.type === 'build' || item.type === 'order') && <ArrangeExercise {...exerciseProps} />}
          {item.type === 'inspect' && <InspectExercise {...exerciseProps} />}
          {item.type === 'spot' && <SpotExercise {...exerciseProps} />}
        </div>

        {/* Byte coaching at the bottom, and the dots that show the way through */}
        <div className="mt-auto space-y-5 pt-2">
          <Part id="lesson.coach">
          <div className={feedback ? 'hidden sm:block' : ''}>
            <CoachBubble mood={coachMood}>{coachText}</CoachBubble>
          </div>
          </Part>
          <Part id="lesson.stepDots">
          <StepDots states={dotStates} />
          </Part>
        </div>
       </div>

        <Part id="lesson.sidebar">
        <LessonSidebar
          unitId={unitId}
          title={lessonTitle}
          goal={lessonGoal}
          terms={terms}
          correct={rightCount}
          answered={answeredCount}
          combo={combo}
          bestCombo={bestCombo}
        />
        </Part>
      </main>

      {/* Bottom bar: "Check", or the feedback with "Continue" */}
      <footer
        className={`fixed inset-x-0 bottom-0 border-t-[1.5px] ${
          !feedback
            ? 'border-line bg-card'
            : feedback.correct
              ? 'animate-slide-up border-xpbox-bd bg-xpbox-bg'
              : 'animate-slide-up border-shield-bd bg-shield-bg'
        }`}
        aria-live="polite"
      >
        <div className="mx-auto flex max-w-2xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          {feedback && (
            <div className={`flex items-start gap-3 ${feedback.correct ? 'text-xpbox-tx' : 'text-shield-tx'}`}>
              <Mascot className="hidden h-12 w-12 shrink-0 animate-pop sm:block" mood={feedback.correct ? (combo >= 3 ? 'cheer' : 'proud') : 'worried'} />
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 text-lg font-extrabold">
                  {feedback.correct ? <Check className="h-5 w-5" aria-hidden="true" /> : <X className="h-5 w-5" aria-hidden="true" />}
                  {t(feedback.correct ? 'lesson.correct' : 'lesson.incorrect')}
                  {feedback.correct && combo >= 3 && (
                    <span className="animate-pop rounded-md bg-xp px-2 py-0.5 font-mono text-xs text-midnight">{t('lesson.combo', { n: combo })}</span>
                  )}
                </p>
                {feedback.choice?.outcome && <p className="mt-1 text-sm text-ink">{feedback.choice.outcome}</p>}
                {rightAnswer && <p className="mt-1 text-sm font-bold">{t('lesson.correctAnswerIs', { answer: rightAnswer })}</p>}
                {item.explain && (
                  <p className="mt-1 text-sm text-ink">
                    <GlossaryText text={item.explain} enabled={glossary} />
                  </p>
                )}
                <Part id="lesson.report">
                <button
                  type="button"
                  onClick={() => setReporting(true)}
                  className="mt-1 flex items-center gap-1 text-xs font-semibold text-muted hover:underline"
                >
                  <Flag className="h-3 w-3" aria-hidden="true" /> {t('report.link')}
                </button>
                </Part>
              </div>
            </div>
          )}

          <Part id="lesson.hints">
          {!feedback && hintable && (
            <div className="flex min-w-0 items-start gap-2">
              <button
                type="button"
                onClick={takeHint}
                disabled={hintLevel >= 2}
                className="flex shrink-0 items-center gap-1.5 rounded-[10px] border-[1.5px] border-streak-bd bg-streak-bg px-3 py-2 text-sm font-bold text-streak-tx disabled:opacity-50"
              >
                <Lightbulb className="h-4 w-4" aria-hidden="true" /> {t('lesson.hint')}
              </button>
              {hintLevel >= 1 && item.hint && <p className="animate-pop text-sm text-slate-700 dark:text-slate-300" role="status">{item.hint}</p>}
              {hintLevel >= 2 && <p className="animate-pop text-sm text-slate-700 dark:text-slate-300" role="status">{t('lesson.hintRemoved')}</p>}
            </div>
          )}
          </Part>

          <div className="sm:ml-auto sm:w-48 sm:shrink-0">
            {item.type === 'info' || feedback ? (
              <button type="button" data-footer="true" className={primaryButton} onClick={next} autoFocus={Boolean(feedback)}>
                {t('lesson.continue')}
              </button>
            ) : item.type === 'match' ? null : (
              <button type="button" data-footer="true" className={primaryButton} disabled={!ready} onClick={check}>
                {t('lesson.check')}
              </button>
            )}
          </div>
        </div>
      </footer>

      {reporting && <ReportDialog itemId={item.id} onClose={() => setReporting(false)} />}
    </div>
  )
}
