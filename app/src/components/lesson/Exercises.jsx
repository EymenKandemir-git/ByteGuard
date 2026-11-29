// The exercise screens inside a lesson.
// - ChoiceExercise: multiple choice, fill-the-gap and true/false (all "pick one")
// - MatchExercise:  tap two items that belong together
// - InfoCard:       a teaching card with no question
import { useState } from 'react'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import Mascot from '../Mascot.jsx'

// Colours of an answer button before and after "Check".
function choiceClass({ isSelected, revealed, correct }) {
  if (revealed && correct) return 'border-success bg-success/15 text-success-dark dark:text-success'
  if (revealed && isSelected) return 'border-alert bg-alert/10 text-alert'
  if (isSelected) return 'border-brand bg-brand/10 text-brand-dark dark:text-brand'
  return 'border-slate-300 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-card-dark dark:hover:bg-slate-800'
}

export function InfoCard({ item }) {
  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <Mascot className="h-20 w-20" />
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-card-dark">
        <h2 className="font-display text-2xl font-black">{item.title}</h2>
        <p className="mt-3 text-lg leading-relaxed text-slate-700 dark:text-slate-300">{item.text}</p>
      </div>
    </div>
  )
}

// choices: [{ text, correct }]; selected: index of the picked choice or null.
export function ChoiceExercise({ item, choices, selected, onSelect, revealed }) {
  const { t } = useI18n()
  const instruction = { mc: 'lesson.pickAnswer', fill: 'lesson.fillGap', tf: 'lesson.trueOrFalse' }[item.type]

  // For "fill", show the sentence with the picked word in the gap.
  let prompt = item.question ?? item.statement
  if (item.type === 'fill') {
    const [before, after] = item.sentence.split('___')
    prompt = (
      <>
        {before}
        <span className="mx-1 inline-block min-w-20 border-b-4 border-brand px-1 text-brand-dark dark:text-brand">
          {selected !== null ? choices[selected].text : ' '}
        </span>
        {after}
      </>
    )
  }

  return (
    <div>
      <p className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{t(instruction)}</p>
      <h2 className="mt-2 font-display text-2xl font-black leading-snug">{prompt}</h2>
      <div className={`mt-6 grid gap-3 ${item.type === 'tf' ? 'grid-cols-2' : ''}`} role="radiogroup">
        {choices.map((choice, index) => (
          <button
            key={choice.text}
            type="button"
            role="radio"
            aria-checked={selected === index}
            disabled={revealed}
            onClick={() => onSelect(index)}
            className={`btn-3d rounded-2xl border-2 px-4 py-4 text-left font-semibold transition ${
              item.type === 'tf' ? 'text-center text-lg' : ''
            } ${choiceClass({ isSelected: selected === index, revealed, correct: choice.correct })}`}
          >
            {choice.text}
          </button>
        ))}
      </div>
    </div>
  )
}

// onWrong(): called the first time the learner makes a wrong pair.
// onDone(): called when every pair is matched.
export function MatchExercise({ item, onWrong, onDone }) {
  const { t } = useI18n()
  const [matched, setMatched] = useState([]) // left texts that are done
  const [left, setLeft] = useState(null)
  const [right, setRight] = useState(null)
  const [wrong, setWrong] = useState(false) // red flash after a wrong pair
  const [hadWrong, setHadWrong] = useState(false)

  const answerFor = Object.fromEntries(item.pairs)
  const doneRights = matched.map((text) => answerFor[text])

  function tryPair(nextLeft, nextRight) {
    if (nextLeft === null || nextRight === null) return
    if (answerFor[nextLeft] === nextRight) {
      const nextMatched = [...matched, nextLeft]
      setMatched(nextMatched)
      setLeft(null)
      setRight(null)
      if (nextMatched.length === item.pairs.length) onDone(hadWrong)
    } else {
      setWrong(true)
      if (!hadWrong) {
        setHadWrong(true)
        onWrong()
      }
      setTimeout(() => {
        setWrong(false)
        setLeft(null)
        setRight(null)
      }, 600)
    }
  }

  function tileClass(isDone, isPicked) {
    if (isDone) return 'border-success/40 bg-success/10 text-success-dark opacity-60 dark:text-success'
    if (isPicked && wrong) return 'border-alert bg-alert/10 text-alert'
    if (isPicked) return 'border-brand bg-brand/10 text-brand-dark dark:text-brand'
    return 'border-slate-300 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-card-dark dark:hover:bg-slate-800'
  }

  const tile = 'btn-3d min-h-16 rounded-2xl border-2 px-3 py-3 text-sm font-semibold transition'

  return (
    <div>
      <p className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{t('lesson.matchPairs')}</p>
      <h2 className="mt-2 font-display text-2xl font-black">{item.prompt}</h2>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-3">
          {item.pairs.map(([text]) => {
            const isDone = matched.includes(text)
            return (
              <button
                key={text}
                type="button"
                disabled={isDone || wrong}
                aria-pressed={left === text}
                onClick={() => {
                  setLeft(text)
                  tryPair(text, right)
                }}
                className={`${tile} ${tileClass(isDone, left === text)}`}
              >
                {text}
              </button>
            )
          })}
        </div>
        <div className="flex flex-col gap-3">
          {item.rightOrder.map((text) => {
            const isDone = doneRights.includes(text)
            return (
              <button
                key={text}
                type="button"
                disabled={isDone || wrong}
                aria-pressed={right === text}
                onClick={() => {
                  setRight(text)
                  tryPair(left, text)
                }}
                className={`${tile} ${tileClass(isDone, right === text)}`}
              >
                {text}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
