// The pieces that make the lesson screen feel full and friendly, not like an exam:
// - SceneHeader:   a coloured band with the unit's icon and the lesson name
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
    <div className={`relative overflow-hidden rounded-3xl bg-linear-to-br ${theme.gradient} px-5 py-4 text-white shadow-md`}>
      {/* Decorative bubbles */}
      <span className="absolute -right-6 -top-8 h-28 w-28 rounded-full bg-white/15" aria-hidden="true" />
      <span className="absolute -bottom-10 right-16 h-20 w-20 rounded-full bg-white/10" aria-hidden="true" />
      <div className="relative flex items-center gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/20 ring-2 ring-white/30">
          <Icon className="h-7 w-7" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          {label && <p className="text-xs font-black uppercase tracking-widest opacity-90">{label}</p>}
          <p className="truncate font-display text-lg font-black">{title}</p>
        </div>
      </div>
    </div>
  )
}

export function CoachBubble({ mood = 'happy', children }) {
  return (
    <div className="flex items-end gap-3">
      <Mascot className="h-16 w-16 shrink-0 animate-float" mood={mood} />
      <p className="relative rounded-2xl rounded-bl-sm border-2 border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm dark:border-slate-700 dark:bg-card-dark dark:text-slate-200">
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
          className={`h-2.5 rounded-full transition-all ${
            state === 'current'
              ? 'w-6 bg-brand'
              : state === 'done'
                ? 'w-2.5 bg-success'
                : state === 'wrong'
                  ? 'w-2.5 bg-alert'
                  : 'w-2.5 bg-slate-300 dark:bg-slate-600'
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
      <p className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
        <BookOpen className="h-3.5 w-3.5" aria-hidden="true" /> {t('lessonScene.words')}
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {terms.map((term) => (
          <button
            key={term.id}
            type="button"
            aria-expanded={open === term.id}
            onClick={() => setOpen(open === term.id ? null : term.id)}
            className={`rounded-full border-2 px-3 py-1 text-sm font-bold transition ${
              open === term.id ? 'border-brand bg-brand text-white' : 'border-slate-300 hover:border-brand dark:border-slate-600'
            }`}
          >
            {term.term}
          </button>
        ))}
      </div>
      {current && <p className="mt-2 animate-pop rounded-xl bg-brand/10 px-3 py-2 text-sm">{current.text}</p>}
    </div>
  )
}

export function LessonSidebar({ unitId, title, goal, terms, correct, answered, combo, bestCombo }) {
  const { t } = useI18n()
  const partOn = usePartOn()
  const theme = themeOf(unitId)
  const Icon = theme.icon
  const stat = (StatIcon, value, label, tone) => (
    <div className={`rounded-2xl ${tone} p-3 text-center`}>
      <StatIcon className="mx-auto h-5 w-5" aria-hidden="true" />
      <p className="mt-1 font-display text-xl font-black tabular-nums">{value}</p>
      <p className="text-[11px] font-bold uppercase tracking-wider opacity-80">{label}</p>
    </div>
  )
  return (
    <aside className="hidden space-y-4 lg:block" aria-label={t('lessonScene.sidebar')}>
      <div className="rounded-3xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-card-dark">
        <div className="flex items-center gap-3">
          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${theme.solid} text-white`}>
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="font-display font-black leading-tight">{title}</p>
        </div>
        {goal && (
          <p className="mt-3 flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
            <Target className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" /> {goal}
          </p>
        )}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {stat(Trophy, `${correct}/${answered}`, t('lessonScene.right'), 'bg-success/10 text-success-dark dark:text-success')}
        {stat(Flame, combo, t('lessonScene.combo'), 'bg-xp/15 text-xp-dark dark:text-xp')}
        {stat(Flame, bestCombo, t('lessonScene.best'), 'bg-brand/10 text-brand-dark dark:text-brand')}
      </div>
      {terms.length > 0 && partOn('lesson.wordChips') && (
        <div className="rounded-3xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-card-dark">
          <TermChips terms={terms} />
        </div>
      )}
    </aside>
  )
}
