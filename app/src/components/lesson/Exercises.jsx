// The exercise screens inside a lesson. Each type gets the current item, the
// learner's answer so far ("value"), a way to change it ("onChange") and
// whether the answer has been checked ("revealed").
//
// - InfoCard:        a teaching card with no question
// - ChoiceExercise:  multiple choice, fill-the-gap, true/false
// - ScenarioExercise: a short story; each choice shows its consequence
// - ArrangeExercise: build a command from word tiles, or put steps in order
// - InspectExercise: tap every suspicious part of a fake email or text
// - SpotExercise:    tap the dangerous lines in code or a log
// - MatchExercise:   tap the pairs that belong together
import { Paperclip, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { usePartOn } from '../../admin/Part.jsx'
import { themeOf } from '../../data/unitThemes.js'
import { useProgress } from '../../progress.jsx'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import GlossaryText from '../GlossaryText.jsx'
import Mascot from '../Mascot.jsx'
import { TermChips, lessonTerms } from './LessonScene.jsx'

const instructionClass = 'text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400'
const neutralTile = 'border-slate-300 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-card-dark dark:hover:bg-slate-800'

// Colours of an answer button before and after "Check".
function choiceClass({ isSelected, revealed, correct }) {
  if (revealed && correct) return 'border-success bg-success/15 text-success-dark dark:text-success'
  if (revealed && isSelected) return 'border-alert bg-alert/10 text-alert'
  if (isSelected) return 'border-brand bg-brand/10 text-brand-dark dark:text-brand'
  return neutralTile
}

// Small number shown on answers, for keyboard users (press 1, 2, 3...).
function KeyHint({ n }) {
  return (
    <span className="mr-3 hidden h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current text-xs opacity-60 sm:inline-flex" aria-hidden="true">
      {n}
    </span>
  )
}

// A red "SIMULATION" ribbon on anything that imitates a real attack (blueprint safety rule).
function SimulationRibbon() {
  const { t } = useI18n()
  return (
    <div className="flex items-center gap-1.5 bg-alert px-3 py-1 text-xs font-black uppercase tracking-widest text-white">
      <TriangleAlert className="h-3.5 w-3.5" aria-hidden="true" /> {t('exercise.simulation')}
    </div>
  )
}

// A teaching card: a coloured picture band with the unit's icon, the idea,
// and the "words to know" that appear in it.
export function InfoCard({ item, glossary, unitId }) {
  const { t } = useI18n()
  const partOn = usePartOn()
  const theme = themeOf(unitId)
  const Icon = theme.icon
  const terms = glossary && partOn('lesson.wordChips') ? lessonTerms([item]) : []
  // Blueprint #57: the same idea, with an example for the learner's own situation
  // (from the onboarding goal: protect myself = home, school = school, career/IT = work).
  const { goal } = useProgress()
  const audience = { protect: 'home', school: 'school', career: 'work', it: 'work' }[goal] ?? 'home'
  const example = item.examples?.[audience]
  return (
    <article className="overflow-hidden rounded-3xl border-2 border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-card-dark">
      <div className={`relative flex h-32 items-center justify-center overflow-hidden bg-linear-to-br sm:h-40 ${theme.gradient}`} aria-hidden="true">
        <span className="absolute -left-8 -top-10 h-32 w-32 rounded-full bg-white/15" />
        <span className="absolute -bottom-12 right-6 h-36 w-36 rounded-full bg-white/10" />
        <span className="absolute right-1/4 top-4 h-5 w-5 rounded-full bg-white/25" />
        <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-white/25 ring-4 ring-white/30 sm:h-24 sm:w-24">
          <Icon className="h-10 w-10 text-white sm:h-12 sm:w-12" />
        </span>
      </div>
      <div className="p-5 sm:p-6">
        <p className={`text-xs font-black uppercase tracking-widest ${theme.text}`}>{t('lessonScene.newIdea')}</p>
        <h2 className="mt-1 font-display text-2xl font-black">{item.title}</h2>
        <p className="mt-3 text-lg leading-relaxed text-slate-700 dark:text-slate-300">
          <GlossaryText text={item.text} enabled={glossary} />
        </p>
        {example && (
          <p className={`mt-4 rounded-2xl ${theme.soft} px-4 py-3 text-base leading-relaxed`}>
            <span className={`block text-xs font-black uppercase tracking-widest ${theme.text}`}>{t(`lessonScene.forYou.${audience}`)}</span>
            {example}
          </p>
        )}
        {terms.length > 0 && (
          <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-700">
            <TermChips terms={terms} />
          </div>
        )}
      </div>
    </article>
  )
}

// choices: [{ text, correct }]; value: index of the picked choice or null.
export function ChoiceExercise({ item, choices, value, onChange, revealed, glossary, removed = -1 }) {
  const { t } = useI18n()
  const instruction = { mc: 'lesson.pickAnswer', fill: 'lesson.fillGap', tf: 'lesson.trueOrFalse' }[item.type]

  // For "fill", show the sentence with the picked word in the gap.
  let prompt = <GlossaryText text={item.question ?? item.statement} enabled={glossary} />
  if (item.type === 'fill') {
    const [before, after] = item.sentence.split('___')
    prompt = (
      <>
        {before}
        <span className="mx-1 inline-block min-w-20 border-b-4 border-brand px-1 text-brand-dark dark:text-brand">
          {value !== null ? choices[value].text : ' '}
        </span>
        {after}
      </>
    )
  }

  return (
    <div>
      <p className={instructionClass}>{t(instruction)}</p>
      <h2 className="mt-2 font-display text-2xl font-black leading-snug">{prompt}</h2>
      <div className={`mt-6 grid gap-3 ${item.type === 'tf' ? 'grid-cols-2' : ''}`} role="radiogroup">
        {choices.map((choice, index) => (
          <button
            key={choice.text}
            type="button"
            role="radio"
            aria-checked={value === index}
            disabled={revealed || index === removed}
            onClick={() => onChange(index)}
            className={`btn-3d flex items-center rounded-2xl border-2 px-4 py-4 text-left font-semibold transition ${
              item.type === 'tf' ? 'justify-center text-lg' : ''
            } ${choiceClass({ isSelected: value === index, revealed, correct: choice.correct })}`}
          >
            <KeyHint n={index + 1} />
            <span className={index === removed ? 'line-through opacity-40' : ''}>{choice.text}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

// A story moment: pick what to do. Every choice has its own outcome text.
export function ScenarioExercise({ item, value, onChange, revealed, glossary, removed = -1 }) {
  const { t } = useI18n()
  return (
    <div>
      <p className={instructionClass}>{t('exercise.scenario')}</p>
      <div className="mt-3 flex items-start gap-3">
        <Mascot className="h-14 w-14 shrink-0" mood="thinking" />
        <div className="rounded-2xl rounded-tl-sm border border-slate-200 bg-white p-4 leading-relaxed shadow-sm dark:border-slate-700 dark:bg-card-dark">
          <GlossaryText text={item.story} enabled={glossary} />
        </div>
      </div>
      <h2 className="mt-5 font-display text-xl font-black">{item.question}</h2>
      <div className="mt-4 grid gap-3" role="radiogroup">
        {item.choices.map((choice, index) => (
          <button
            key={choice.text}
            type="button"
            role="radio"
            aria-checked={value === index}
            disabled={revealed || index === removed}
            onClick={() => onChange(index)}
            className={`btn-3d flex items-center rounded-2xl border-2 px-4 py-4 text-left font-semibold transition ${choiceClass({
              isSelected: value === index,
              revealed,
              correct: choice.correct,
            })}`}
          >
            <KeyHint n={index + 1} />
            <span className={index === removed ? 'line-through opacity-40' : ''}>{choice.text}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

// Word tiles (build) or step cards (order). value: list of picked pool indices.
export function ArrangeExercise({ item, value, onChange, revealed }) {
  const { t } = useI18n()
  const isBuild = item.type === 'build'
  const picked = value ?? []
  const tile = `btn-3d rounded-xl border-2 px-3 py-2 font-semibold transition ${isBuild ? 'font-mono text-sm' : 'text-left text-sm'}`

  return (
    <div>
      <p className={instructionClass}>{t(isBuild ? 'exercise.build' : 'exercise.order')}</p>
      <h2 className="mt-2 font-display text-2xl font-black leading-snug">{item.prompt}</h2>

      {/* The answer area */}
      <div
        className={`mt-6 min-h-20 rounded-2xl border-2 border-dashed p-3 ${
          isBuild ? 'flex flex-wrap content-start gap-2' : 'flex flex-col gap-2'
        } border-slate-300 dark:border-slate-600`}
        aria-label={t('exercise.yourAnswer')}
      >
        {picked.length === 0 && <span className="self-center text-sm text-slate-400">{t('exercise.tapTiles')}</span>}
        {picked.map((poolIndex, position) => (
          <button
            key={poolIndex}
            type="button"
            disabled={revealed}
            onClick={() => onChange(picked.filter((_, i) => i !== position))}
            className={`${tile} border-brand bg-brand/10 text-brand-dark dark:text-brand`}
          >
            {!isBuild && <span className="mr-2 font-black">{position + 1}.</span>}
            {item.pool[poolIndex].text}
          </button>
        ))}
      </div>

      {/* The tiles still available */}
      <div className={`mt-4 ${isBuild ? 'flex flex-wrap gap-2' : 'flex flex-col gap-2'}`}>
        {item.pool.map((piece, poolIndex) => {
          const used = picked.includes(poolIndex)
          return (
            <button
              key={poolIndex}
              type="button"
              disabled={used || revealed}
              onClick={() => onChange([...picked, poolIndex])}
              className={`${tile} ${used ? 'invisible' : neutralTile}`}
            >
              {piece.text}
            </button>
          )
        })}
      </div>
    </div>
  )
}

// A fake email or text message. value: list of tapped part indices.
export function InspectExercise({ item, value, onChange, revealed }) {
  const { t } = useI18n()
  const picked = value ?? []
  const toggle = (index) => onChange(picked.includes(index) ? picked.filter((i) => i !== index) : [...picked, index])

  function partClass(index, part) {
    const isPicked = picked.includes(index)
    if (revealed && part.bad) return isPicked ? 'bg-success/20 ring-2 ring-success' : 'bg-xp/20 ring-2 ring-xp'
    if (revealed && isPicked) return 'bg-alert/15 ring-2 ring-alert'
    if (isPicked) return 'bg-alert/15 ring-2 ring-alert'
    return 'hover:bg-slate-100 dark:hover:bg-slate-800'
  }

  const fieldLabel = { from: t('exercise.from'), to: t('exercise.to'), subject: t('exercise.subject') }

  return (
    <div>
      <p className={instructionClass}>{t('exercise.inspect')}</p>
      <h2 className="mt-2 font-display text-2xl font-black leading-snug">{item.prompt}</h2>
      <div className="mt-5 overflow-hidden rounded-2xl border-2 border-slate-300 bg-white shadow-sm dark:border-slate-600 dark:bg-card-dark">
        <SimulationRibbon />
        <div className="space-y-1 p-3 text-sm">
          {item.parts.map((part, index) => {
            const label = fieldLabel[part.field]
            return (
              <button
                key={index}
                type="button"
                disabled={revealed}
                aria-pressed={picked.includes(index)}
                onClick={() => toggle(index)}
                className={`block w-full rounded-lg px-2 py-1.5 text-left transition ${partClass(index, part)} ${
                  part.field === 'subject' ? 'font-bold' : ''
                } ${part.field === 'link' ? 'text-sky-700 underline dark:text-sky-400' : ''}`}
              >
                {label && <span className="mr-2 text-slate-500 dark:text-slate-400">{label}:</span>}
                {part.field === 'attachment' && <Paperclip className="mr-1 inline h-4 w-4" aria-hidden="true" />}
                {part.text}
              </button>
            )
          })}
        </div>
      </div>
      {revealed && (
        <ul className="mt-4 space-y-1 text-sm">
          {item.parts
            .filter((part) => part.bad)
            .map((part) => (
              <li key={part.text} className="rounded-lg bg-xp/10 px-3 py-1.5">
                <span className="font-bold">{part.text}</span>: {part.why}
              </li>
            ))}
        </ul>
      )}
    </div>
  )
}

// Lines of code or a log. value: list of tapped line indices.
export function SpotExercise({ item, value, onChange, revealed }) {
  const { t } = useI18n()
  const picked = value ?? []
  const bad = item.bad
  const toggle = (index) => onChange(picked.includes(index) ? picked.filter((i) => i !== index) : [...picked, index])

  function lineClass(index) {
    const isPicked = picked.includes(index)
    if (revealed && bad.includes(index)) return isPicked ? 'bg-success/25' : 'bg-xp/25'
    if (isPicked) return 'bg-alert/25'
    return 'hover:bg-white/10'
  }

  return (
    <div>
      <p className={instructionClass}>{t(item.kind === 'log' ? 'exercise.spotLog' : 'exercise.spotCode')}</p>
      <h2 className="mt-2 font-display text-2xl font-black leading-snug">{item.prompt}</h2>
      <div className="mt-5 overflow-x-auto rounded-2xl bg-midnight p-2 font-mono text-xs text-slate-100 sm:text-sm">
        {item.lines.map((line, index) => (
          <button
            key={index}
            type="button"
            disabled={revealed}
            aria-pressed={picked.includes(index)}
            onClick={() => toggle(index)}
            className={`flex w-full gap-3 whitespace-pre rounded px-2 py-1 text-left transition ${lineClass(index)}`}
          >
            <span className="select-none text-slate-500">{String(index + 1).padStart(2, ' ')}</span>
            <span>{line}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

// onWrong(): called the first time the learner makes a wrong pair.
// onDone(): called when every pair is matched.
export function MatchExercise({ item, onWrong, onDone, onTap }) {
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
      onTap?.('correct')
      const nextMatched = [...matched, nextLeft]
      setMatched(nextMatched)
      setLeft(null)
      setRight(null)
      if (nextMatched.length === item.pairs.length) onDone(hadWrong)
    } else {
      onTap?.('wrong')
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
    if (isPicked && wrong) return 'animate-shake border-alert bg-alert/10 text-alert'
    if (isPicked) return 'border-brand bg-brand/10 text-brand-dark dark:text-brand'
    return neutralTile
  }

  const tile = 'btn-3d min-h-16 rounded-2xl border-2 px-3 py-3 text-sm font-semibold transition'

  return (
    <div>
      <p className={instructionClass}>{t('lesson.matchPairs')}</p>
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

// ---------- Checking answers ----------
const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x))

// Has the learner given enough of an answer to press "Check"?
export function isReady(item, value) {
  if (value === null || value === undefined) return false
  if (Array.isArray(value)) return item.type === 'order' ? value.length === item.pool.length : value.length > 0
  return true
}

// Is the answer right? choices: the buttons shown for mc/fill/tf.
export function isCorrect(item, value, choices) {
  switch (item.type) {
    case 'mc':
    case 'fill':
    case 'tf':
      return choices[value].correct
    case 'scenario':
      return item.choices[value].correct
    case 'build':
    case 'order':
      return value.map((i) => item.pool[i].text).join('\u0000') === item.answerTexts.join('\u0000')
    case 'inspect':
      return sameSet(value, item.parts.map((part, i) => (part.bad ? i : null)).filter((i) => i !== null))
    case 'spot':
      return sameSet(value, item.bad)
    default:
      return false
  }
}

// The right answer, written out, for the "Not quite" panel.
export function correctAnswerText(item, choices, t) {
  switch (item.type) {
    case 'mc':
    case 'fill':
    case 'tf':
      return choices.find((choice) => choice.correct).text
    case 'scenario':
      return item.choices.find((choice) => choice.correct).text
    case 'build':
      return item.answerTexts.join(' ')
    case 'order':
      return item.answerTexts.map((text, i) => `${i + 1}. ${text}`).join('  ')
    case 'spot':
      return t('exercise.lines', { lines: item.bad.map((i) => i + 1).join(', ') })
    default:
      return null // inspect shows its own list
  }
}
