// Plays a list of items (teaching cards and questions) one by one.
//
// The rules:
// - Wrong answer: lose a shield (not in practice), the question is saved for
//   the Practice Hub, and it comes back at the end of the lesson.
// - No shields left: the lesson stops (shields refill tomorrow, or in the shop).
// - Practice: no shields lost, right answers are removed from the mistakes list.
// - At the end, progress.finishStep() gives XP, streak and quest gems.
import { Award, Check, Flame, Gem, Shield, X, Zap } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import { MAX_SHIELDS, useProgress } from '../../progress.jsx'
import Mascot from '../Mascot.jsx'
import { primaryButton as primary, secondaryButton as secondary } from '../ui.jsx'
import { ChoiceExercise, InfoCard, MatchExercise } from './Exercises.jsx'

// ---------- Small pieces ----------
// Full-width versions of the shared button styles.
const primaryButton = `${primary} w-full`
const secondaryButton = `${secondary} w-full`

export function TopBar({ percent, shields, practice, onQuit }) {
  const { t } = useI18n()
  return (
    <div className="mx-auto flex w-full max-w-2xl items-center gap-4 px-4 pt-5">
      <button
        type="button"
        onClick={onQuit}
        className="rounded-xl p-2 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800"
        aria-label={t('lesson.quit')}
        title={t('lesson.quit')}
      >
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
        <div className="h-full rounded-full bg-success transition-all duration-500" style={{ width: `${percent}%` }} />
      </div>
      {!practice && (
        <span className="flex items-center gap-1 font-display font-black text-alert" title={t('stats.shields')}>
          <Shield className="h-5 w-5" fill="currentColor" aria-hidden="true" />
          {shields}
          <span className="sr-only">{t('stats.shields')}</span>
        </span>
      )}
    </div>
  )
}

// A full-page message with the mascot (used for "out of shields" and "nothing here").
function MessageScreen({ title, text, children }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-6 py-16 text-center">
      <Mascot className="h-24 w-24" />
      <h1 className="font-display text-2xl font-black">{title}</h1>
      {text && <p className="text-slate-600 dark:text-slate-400">{text}</p>}
      <div className="mt-2 flex w-full flex-col gap-3">{children}</div>
    </div>
  )
}

function ResultTile({ icon: Icon, label, value, tone }) {
  return (
    <div className={`flex flex-col items-center gap-1 rounded-2xl border-2 p-3 ${tone}`}>
      <Icon className="h-6 w-6" aria-hidden="true" />
      <span className="font-display text-xl font-black">{value}</span>
      <span className="text-xs font-bold uppercase tracking-wider">{label}</span>
    </div>
  )
}

export function FinishScreen({ summary, accuracy, perfect, practice, exitTo }) {
  const { t } = useI18n()
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-5 px-6 py-12 text-center">
      <Mascot className="h-28 w-28" />
      <h1 className="font-display text-3xl font-black text-brand-dark dark:text-brand">
        {t(practice ? 'lesson.practiceCompleteTitle' : 'lesson.completeTitle')}
      </h1>
      {perfect && !practice && <p className="font-bold text-success-dark dark:text-success">{t('lesson.perfect')}</p>}

      <div className="grid w-full grid-cols-3 gap-3">
        <ResultTile icon={Zap} label={t('lesson.xpEarned')} value={`+${summary.xpGained}`} tone="border-brand/40 text-brand-dark dark:text-brand" />
        <ResultTile icon={Award} label={t('lesson.accuracy')} value={`${accuracy}%`} tone="border-success/40 text-success-dark dark:text-success" />
        <ResultTile icon={Flame} label={t('stats.streak')} value={summary.streak} tone="border-xp/40 text-xp-dark dark:text-xp" />
      </div>

      {(summary.quests.length > 0 || summary.shieldEarned) && (
        <ul className="w-full space-y-2 text-left">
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
        </ul>
      )}

      <Link to={exitTo} className={`${primaryButton} mt-2`} autoFocus>
        {t('lesson.continue')}
      </Link>
    </div>
  )
}

// ---------- The player ----------
// finish: { key, type, practice } passed to progress.finishStep at the end.
export default function LessonPlayer({ items: startItems, translated, finish, exitTo }) {
  const { t } = useI18n()
  const navigate = useNavigate()
  const progress = useProgress()
  const practice = Boolean(finish.practice)

  const [queue, setQueue] = useState(startItems) // grows when a question must be retried
  const [position, setPosition] = useState(0)
  const [selected, setSelected] = useState(null)
  const [feedback, setFeedback] = useState(null) // null while answering, else { correct }
  const [doneCount, setDoneCount] = useState(0)
  const [wrongIds, setWrongIds] = useState([])
  const [summary, setSummary] = useState(null)

  const item = queue[position]
  const total = startItems.length
  const questionCount = startItems.filter((entry) => entry.type !== 'info').length

  // True/false questions use the same buttons as multiple choice.
  const choices =
    item?.type === 'tf'
      ? [
          { text: t('lesson.trueLabel'), correct: item.answer === true },
          { text: t('lesson.falseLabel'), correct: item.answer === false },
        ]
      : item?.choices

  function recordWrong() {
    if (!practice) progress.loseShield()
    progress.addMistake(item.id)
    setWrongIds((ids) => (ids.includes(item.id) ? ids : [...ids, item.id]))
  }

  function check() {
    const correct = choices[selected].correct
    if (correct) {
      setDoneCount((n) => n + 1)
      if (practice) progress.removeMistake(item.id)
    } else {
      recordWrong()
      setQueue((list) => [...list, item]) // try again at the end
    }
    setFeedback({ correct })
  }

  function next() {
    if (position + 1 >= queue.length) {
      setSummary(progress.finishStep({ ...finish, perfect: wrongIds.length === 0 }))
      return
    }
    setPosition(position + 1)
    setSelected(null)
    setFeedback(null)
  }

  function quit() {
    if (doneCount === 0 || window.confirm(t('lesson.quitConfirm'))) navigate(exitTo)
  }

  // ---- Special screens ----
  if (total === 0) {
    return (
      <MessageScreen title={t('lesson.emptyTitle')} text={t('lesson.emptyText')}>
        <Link to={exitTo} className={primaryButton}>{t('lesson.back')}</Link>
      </MessageScreen>
    )
  }
  if (summary) {
    const accuracy = questionCount ? Math.round(((questionCount - wrongIds.length) / questionCount) * 100) : 100
    return <FinishScreen summary={summary} accuracy={accuracy} perfect={wrongIds.length === 0} practice={practice} exitTo={exitTo} />
  }
  if (!practice && progress.shields === 0 && !feedback) {
    return (
      <MessageScreen title={t('lesson.outTitle')} text={t('lesson.outText', { max: MAX_SHIELDS })}>
        <Link to="/practice" className={primaryButton}>{t('lesson.goPractice')}</Link>
        <Link to="/shop" className={secondaryButton}>{t('lesson.goShop')}</Link>
        <Link to="/learn" className={secondaryButton}>{t('lesson.backToLearn')}</Link>
      </MessageScreen>
    )
  }

  // ---- The normal lesson screen ----
  return (
    <div className="flex min-h-screen flex-col">
      <TopBar percent={(doneCount / total) * 100} shields={progress.shields} practice={practice} onQuit={quit} />

      <main id="main" className="mx-auto w-full max-w-2xl flex-1 px-4 pb-48 pt-8">
        {!translated && (
          <p className="mb-6 rounded-xl bg-xp/15 px-4 py-2 text-sm font-semibold text-xp-dark dark:text-xp">
            {t('lesson.notTranslated')}
          </p>
        )}
        {/* "key" makes React start each item fresh (no leftover selection) */}
        <div key={position}>
          {item.type === 'info' && <InfoCard item={item} />}
          {item.type === 'match' && (
            <MatchExercise
              item={item}
              onWrong={recordWrong}
              onDone={() => {
                setDoneCount((n) => n + 1)
                if (practice) progress.removeMistake(item.id)
                setFeedback({ correct: true })
              }}
            />
          )}
          {['mc', 'fill', 'tf'].includes(item.type) && (
            <ChoiceExercise item={item} choices={choices} selected={selected} onSelect={setSelected} revealed={Boolean(feedback)} />
          )}
        </div>
      </main>

      {/* Bottom bar: "Check", or the feedback with "Continue" */}
      <footer
        className={`fixed inset-x-0 bottom-0 border-t-2 ${
          !feedback
            ? 'border-slate-200 bg-cloud dark:border-slate-800 dark:bg-midnight'
            : feedback.correct
              ? 'border-success/40 bg-green-50 dark:bg-green-950'
              : 'border-alert/40 bg-red-50 dark:bg-red-950'
        }`}
        aria-live="polite"
      >
        <div className="mx-auto flex max-w-2xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          {feedback && (
            <div className={feedback.correct ? 'text-success-dark dark:text-success' : 'text-alert'}>
              <p className="flex items-center gap-2 font-display text-xl font-black">
                {feedback.correct ? <Check className="h-6 w-6" aria-hidden="true" /> : <X className="h-6 w-6" aria-hidden="true" />}
                {t(feedback.correct ? 'lesson.correct' : 'lesson.incorrect')}
              </p>
              {!feedback.correct && item.type !== 'match' && (
                <p className="mt-1 text-sm font-bold">
                  {t('lesson.correctAnswerIs', { answer: choices.find((choice) => choice.correct).text })}
                </p>
              )}
              {item.explain && <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">{item.explain}</p>}
            </div>
          )}

          <div className="sm:ml-auto sm:w-48 sm:shrink-0">
            {item.type === 'info' ? (
              <button
                type="button"
                className={primaryButton}
                onClick={() => {
                  setDoneCount((n) => n + 1)
                  next()
                }}
              >
                {t('lesson.continue')}
              </button>
            ) : feedback ? (
              <button type="button" className={primaryButton} onClick={next} autoFocus>
                {t('lesson.continue')}
              </button>
            ) : item.type === 'match' ? null : (
              <button type="button" className={primaryButton} disabled={selected === null} onClick={check}>
                {t('lesson.check')}
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  )
}
