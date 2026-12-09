// The pieces that make the lesson screen feel full and friendly, not like an exam:
// - SceneHeader:   a card with the unit's icon and the lesson name
// - CoachBubble:   Byte gives a tip or cheers in a speech bubble
// - StepDots:      one dot per card/question, so learners see how far they are
// - LessonSidebar: lesson goal, live stats and "words to know" (big screens)
// - lessonTerms:   the glossary words that appear in some items
import { BookOpen, Flame, Target, Trophy } from 'lucide-react'
import { useState } from 'react'
import { usePartOn } from '../../admin/Part.jsx'
import { GLOSSARY_PATTERN, findTerm } from '../../data/glossary.js'
import { themeOf } from '../../data/unitThemes.js'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import Mascot from '../Mascot.jsx'

// All the text inside an item, to look for glossary words.
const itemText = (item) =>
  [item.title, item.text, item.question, item.statement, item.sentence, item.prompt, item.story, item.explain, ...(item.options ?? [])].filter(Boolean).join(' ')

// The glossary entries used in these items (each once, in order of appearance).
export function lessonTerms(items) {
  const seen = new Map()
  for (const item of items) {
    for (const match of itemText(item).matchAll(GLOSSARY_PATTERN)) {
      const entry = findTerm(match[0])
      if (entry && !seen.has(entry.id)) seen.set(entry.id, entry)
    }
  }
  return [...seen.values()]
}

export function SceneHeader({ unitId, title, label }) {
  const theme = themeOf(unitId)
  const Icon = theme.icon
  return (
    <div className="rounded-2xl border-[1.5px] border-line bg-card px-5 py-4">
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-brand-border bg-brand-soft text-brand-ink">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          {label && <p className="font-mono text-xs font-bold text-brand-ink">{label}</p>}
          <p className="truncate text-lg font-extrabold">{title}</p>
        </div>
      </div>
    </div>
  )
}

export function CoachBubble({ mood = 'happy', children }) {
  return (
    <div className="flex items-end gap-3">
      <Mascot className="h-12 w-12 shrink-0" mood={mood} />
      <p className="relative rounded-r-xl border-l-[3px] border-brand bg-card px-4 py-3 text-sm font-semibold text-ink shadow-[0_0_0_1.5px_var(--line)]">
        {children}
      </p>
    </div>
  )
}

// state per item: 'done' | 'wrong' | 'current' | 'todo'
export function StepDots({ states }) {
  const { t } = useI18n()
  return (
    <ol className="flex flex-wrap items-center justify-center gap-1.5" aria-label={t('lessonScene.steps')}>
      {states.map((state, i) => (
        <li
          key={i}
          className={`h-2 w-5 rounded-[3px] transition-all ${
            state === 'current'
              ? 'bg-brand ring-2 ring-brand-border'
              : state === 'done'
                ? 'bg-xpbox-tx'
                : state === 'wrong'
                  ? 'bg-shield-tx'
                  : 'bg-line-strong'
          }`}
        >
          <span className="sr-only">{t(`lessonScene.state.${state}`, { n: i + 1 })}</span>
        </li>
      ))}
    </ol>
  )
}

// "Words to know": tap a word to read its meaning.
export function TermChips({ terms }) {
  const { t } = useI18n()
  const [open, setOpen] = useState(null)
  if (terms.length === 0) return null
  const current = terms.find((term) => term.id === open)
  return (
    <div>
      <p className="flex items-center gap-1.5 text-xs font-extrabold text-muted">
        <BookOpen className="h-3.5 w-3.5" aria-hidden="true" /> {t('lessonScene.words')}
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {terms.map((term) => (
          <button
            key={term.id}
            type="button"
            aria-expanded={open === term.id}
            onClick={() => setOpen(open === term.id ? null : term.id)}
            className={`rounded-full border-[1.5px] px-3 py-1 text-sm font-bold transition ${
              open === term.id ? 'border-brand bg-brand text-on-brand' : 'border-line-strong hover:border-brand'
            }`}
          >
            {term.term}
          </button>
        ))}
      </div>
      {current && <p className="mt-2 animate-pop rounded-xl border border-brand-border bg-brand-soft px-3 py-2 text-sm">{current.text}</p>}
    </div>
  )
}

export function LessonSidebar({ unitId, title, goal, terms, correct, answered, combo, bestCombo }) {
  const { t } = useI18n()
  const partOn = usePartOn()
  const theme = themeOf(unitId)
  const Icon = theme.icon
  const stat = (StatIcon, value, label, tone) => (
    <div className={`rounded-xl border p-2.5 text-center ${tone}`}>
      <StatIcon className="mx-auto h-4 w-4" aria-hidden="true" />
      <p className="mt-1 font-mono text-base font-bold tabular-nums">{value}</p>
      <p className="text-[11px] font-semibold text-muted">{label}</p>
    </div>
  )
  return (
    <aside className="hidden space-y-4 lg:block" aria-label={t('lessonScene.sidebar')}>
      <div className="rounded-2xl border-[1.5px] border-line bg-card p-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-brand-border bg-brand-soft text-brand-ink">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="font-extrabold leading-tight">{title}</p>
        </div>
        {goal && (
          <p className="mt-3 flex items-start gap-2 text-sm text-muted">
            <Target className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" /> {goal}
          </p>
        )}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {stat(Trophy, `${correct}/${answered}`, t('lessonScene.right'), 'border-xpbox-bd bg-xpbox-bg text-xpbox-tx')}
        {stat(Flame, combo, t('lessonScene.combo'), 'border-streak-bd bg-streak-bg text-streak-tx')}
        {stat(Flame, bestCombo, t('lessonScene.best'), 'border-brand-border bg-brand-soft text-brand-ink')}
      </div>
      {terms.length > 0 && partOn('lesson.wordChips') && (
        <div className="rounded-2xl border-[1.5px] border-line bg-card p-4">
          <TermChips terms={terms} />
        </div>
      )}
    </aside>
  )
}
