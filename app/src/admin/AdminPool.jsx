// Admin > Question pool: every question of every topic, like a chess puzzle pool.
// - pick a topic, search and filter
// - change a question's difficulty rating and status (published / draft / disabled)
// - edit any question (forms for the common types, JSON for the rest) with a live preview
// - add new questions, delete your own, import / export a topic as JSON
import { Download, Pencil, Plus, Trash2, Upload, X } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { ArrangeExercise, ChoiceExercise, InspectExercise, ScenarioExercise, SpotExercise } from '../components/lesson/Exercises.jsx'
import { choicesOf } from '../components/lesson/QuizRunner.jsx'
import { Card, primaryButton, secondaryButton } from '../components/ui.jsx'
import { defaultRating, poolFor, prepare } from '../content/index.js'
import { themeOf } from '../data/unitThemes.js'
import { TRACKS } from '../data/units.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { setConfig, useAdmin } from './store.js'

const TYPES = ['mc', 'tf', 'fill', 'scenario', 'match', 'build', 'order', 'inspect', 'spot']
const FORM_TYPES = ['mc', 'tf', 'fill', 'scenario'] // the others are edited as JSON
const STATUSES = ['published', 'draft', 'disabled']
const input = 'w-full rounded-xl border-[1.5px] border-slate-300 bg-white px-3 py-2 text-sm dark:border-line-strong dark:bg-midnight'

export const questionText = (item) => item.question ?? item.statement ?? item.sentence ?? item.prompt ?? item.story ?? ''

// Returns an error message key, or null when the question is complete.
export function validate(item) {
  const filled = (text) => typeof text === 'string' && text.trim().length > 0
  switch (item.type) {
    case 'mc':
      if (!filled(item.question)) return 'needQuestion'
      if (!Array.isArray(item.options) || item.options.filter(filled).length < 2) return 'needOptions'
      if (!(item.answer >= 0 && item.answer < item.options.length)) return 'needAnswer'
      return null
    case 'fill':
      if (!filled(item.sentence) || !item.sentence.includes('___')) return 'needGap'
      if (!Array.isArray(item.options) || item.options.filter(filled).length < 2) return 'needOptions'
      if (!(item.answer >= 0 && item.answer < item.options.length)) return 'needAnswer'
      return null
    case 'tf':
      if (!filled(item.statement)) return 'needStatement'
      if (typeof item.answer !== 'boolean') return 'needAnswer'
      return null
    case 'scenario':
      if (!filled(item.story) || !filled(item.question)) return 'needStory'
      if (!Array.isArray(item.choices) || item.choices.length < 2) return 'needOptions'
      if (item.choices.filter((c) => c.correct).length !== 1) return 'needOneCorrect'
      return null
    case 'match':
      return Array.isArray(item.pairs) && item.pairs.length >= 2 ? null : 'needPairs'
    case 'build':
      return Array.isArray(item.tokens) && item.tokens.length >= 2 ? null : 'needTokens'
    case 'order':
      return Array.isArray(item.items) && item.items.length >= 2 ? null : 'needItems'
    case 'inspect':
      return Array.isArray(item.parts) && item.parts.some((p) => p.bad) ? null : 'needParts'
    case 'spot':
      return Array.isArray(item.lines) && Array.isArray(item.bad) && item.bad.length > 0 ? null : 'needLines'
    default:
      return 'badType'
  }
}

// A new, empty question of a type.
function blank(type) {
  return {
    mc: { type, question: '', options: ['', '', ''], answer: 0, explain: '', hint: '' },
    tf: { type, statement: '', answer: true, explain: '' },
    fill: { type, sentence: '___', options: ['', '', ''], answer: 0, explain: '' },
    scenario: { type, story: '', question: '', choices: [{ text: '', correct: true, outcome: '' }, { text: '', correct: false, outcome: '' }] },
    match: { type, prompt: '', pairs: [['', ''], ['', '']] },
    build: { type, prompt: '', tokens: [], distractors: [], explain: '' },
    order: { type, prompt: '', items: [], explain: '' },
    inspect: { type, prompt: '', parts: [{ field: 'from', text: '', bad: true, why: '' }] },
    spot: { type, prompt: '', kind: 'code', lines: [], bad: [], explain: '' },
  }[type]
}

// ---------- Live preview ----------
function Preview({ item }) {
  const { t } = useI18n()
  const [value, setValue] = useState(null)
  if (validate(item)) return <p className="text-sm text-slate-500">{t('admin.pool.previewWaiting')}</p>
  const ready = prepare(item, 'preview')
  const props = { item: ready, value, onChange: setValue, revealed: false, glossary: false }
  if (item.type === 'match') return <p className="text-sm text-slate-500">{t('admin.pool.noPreview')}</p>
  return (
    <div className="pointer-events-auto">
      {['mc', 'fill', 'tf'].includes(item.type) && <ChoiceExercise {...props} choices={choicesOf(ready, t)} />}
      {item.type === 'scenario' && <ScenarioExercise {...props} />}
      {(item.type === 'build' || item.type === 'order') && <ArrangeExercise {...props} />}
      {item.type === 'inspect' && <InspectExercise {...props} />}
      {item.type === 'spot' && <SpotExercise {...props} />}
    </div>
  )
}

// ---------- The editor ----------
function Editor({ entry, unitId, onClose }) {
  const { t, language, languages } = useI18n()
  const isNew = !entry
  const [item, setItem] = useState(() => structuredClone(entry?.item ?? blank('mc')))
  const [rating, setRating] = useState(entry?.rating ?? defaultRating(unitId, item))
  const [status, setStatus] = useState(entry?.status ?? 'draft')
  const [json, setJson] = useState(() => JSON.stringify(entry?.item ?? blank('mc'), null, 2))
  const [jsonError, setJsonError] = useState(null)
  const showForm = FORM_TYPES.includes(item.type)
  const error = validate(item)

  const set = (changes) => setItem((current) => ({ ...current, ...changes }))
  function changeType(type) {
    const next = blank(type)
    setItem(next)
    setJson(JSON.stringify(next, null, 2))
    setRating(defaultRating(unitId, next))
  }
  function changeJson(text) {
    setJson(text)
    try {
      const parsed = JSON.parse(text)
      setItem({ ...parsed, type: item.type })
      setJsonError(null)
    } catch {
      setJsonError(t('admin.pool.badJson'))
    }
  }

  function save() {
    if (error) return
    const clean = { ...item }
    for (const key of ['explain', 'hint']) if (clean[key] === '') delete clean[key]
    const finalRating = Math.max(100, Math.min(3000, Math.round(Number(rating) || defaultRating(unitId, clean))))
    if (!entry || entry.source === 'custom') {
      setConfig((c) => {
        const questions = c.questions
        if (entry) {
          const id = entry.id.split('/')[2]
          return { ...c, questions: { ...questions, custom: questions.custom.map((q) => (q.id === id ? { ...q, item: clean, rating: finalRating, status } : q)) } }
        }
        const id = `c${questions.nextId}`
        return { ...c, questions: { ...questions, nextId: questions.nextId + 1, custom: [...questions.custom, { id, unitId, item: clean, rating: finalRating, status }] } }
      })
    } else {
      setConfig((c) => ({
        ...c,
        // Saved for the language the admin is using; the other languages keep their translation.
        questions: {
          ...c.questions,
          overrides: {
            ...c.questions.overrides,
            [entry.id]: { ...c.questions.overrides[entry.id], items: { ...c.questions.overrides[entry.id]?.items, [language]: clean }, rating: finalRating, status },
          },
        },
      }))
    }
    onClose()
  }

  const optionList = (key) => (
    <div className="space-y-2">
      {item[key].map((option, i) => (
        <div key={i} className="flex items-center gap-2">
          <input type="radio" name="answer" checked={item.answer === i} onChange={() => set({ answer: i })} className="h-4 w-4 accent-teal-500" aria-label={t('admin.pool.markRight', { n: i + 1 })} />
          <input value={option} onChange={(e) => set({ [key]: item[key].map((o, j) => (j === i ? e.target.value : o)) })} className={input} aria-label={t('admin.pool.option', { n: i + 1 })} />
          {item[key].length > 2 && (
            <button type="button" onClick={() => set({ [key]: item[key].filter((_, j) => j !== i), answer: item.answer >= i && item.answer > 0 ? item.answer - 1 : item.answer })} className="text-alert" aria-label={t('admin.pool.removeOption')}>
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      ))}
      {item[key].length < 6 && (
        <button type="button" onClick={() => set({ [key]: [...item[key], ''] })} className="text-sm font-bold text-brand-ink">
          + {t('admin.pool.addOption')}
        </button>
      )}
    </div>
  )

  const field = (label, key, multiline = false) => (
    <label className="block text-sm font-bold">
      {label}
      {multiline ? (
        <textarea value={item[key] ?? ''} onChange={(e) => set({ [key]: e.target.value })} rows={3} className={`${input} mt-1`} />
      ) : (
        <input value={item[key] ?? ''} onChange={(e) => set({ [key]: e.target.value })} className={`${input} mt-1`} />
      )}
    </label>
  )

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4" role="dialog" aria-modal="true" aria-labelledby="editor-title">
      <div className="w-full max-w-5xl rounded-2xl bg-cloud p-5 shadow-2xl dark:bg-midnight">
        <div className="flex items-center gap-3">
          <h2 id="editor-title" className="flex-1 font-display text-xl font-extrabold">{isNew ? t('admin.pool.newTitle') : t('admin.pool.editTitle', { id: entry.id })}</h2>
          <button type="button" onClick={onClose} className="rounded-xl p-2 hover:bg-slate-200 dark:hover:bg-slate-800" aria-label={t('admin.pool.close')}>
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-4 grid gap-5 lg:grid-cols-2">
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <label className="block text-sm font-bold">
                {t('admin.pool.type')}
                <select value={item.type} onChange={(e) => changeType(e.target.value)} disabled={!isNew} className={`${input} mt-1`}>
                  {TYPES.map((type) => (
                    <option key={type} value={type}>{t(`admin.pool.types.${type}`)}</option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-bold">
                {t('admin.pool.rating')}
                <input type="number" min={100} max={3000} step={25} value={rating} onChange={(e) => setRating(e.target.value)} className={`${input} mt-1`} />
              </label>
              <label className="block text-sm font-bold">
                {t('admin.pool.status')}
                <select value={status} onChange={(e) => setStatus(e.target.value)} className={`${input} mt-1`}>
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{t(`admin.pool.statuses.${s}`)}</option>
                  ))}
                </select>
              </label>
            </div>

            {showForm ? (
              <>
                {item.type === 'mc' && field(t('admin.pool.fields.question'), 'question')}
                {item.type === 'tf' && field(t('admin.pool.fields.statement'), 'statement')}
                {item.type === 'fill' && field(t('admin.pool.fields.sentence'), 'sentence')}
                {item.type === 'scenario' && (
                  <>
                    {field(t('admin.pool.fields.story'), 'story', true)}
                    {field(t('admin.pool.fields.question'), 'question')}
                  </>
                )}
                {(item.type === 'mc' || item.type === 'fill') && (
                  <fieldset>
                    <legend className="text-sm font-bold">{t('admin.pool.fields.options')}</legend>
                    {optionList('options')}
                  </fieldset>
                )}
                {item.type === 'tf' && (
                  <fieldset className="flex gap-4 text-sm font-bold">
                    <legend className="mb-1">{t('admin.pool.fields.answer')}</legend>
                    {[true, false].map((value) => (
                      <label key={String(value)} className="flex items-center gap-2">
                        <input type="radio" checked={item.answer === value} onChange={() => set({ answer: value })} className="h-4 w-4 accent-teal-500" />
                        {t(value ? 'lesson.trueLabel' : 'lesson.falseLabel')}
                      </label>
                    ))}
                  </fieldset>
                )}
                {item.type === 'scenario' && (
                  <fieldset className="space-y-2">
                    <legend className="text-sm font-bold">{t('admin.pool.fields.choices')}</legend>
                    {item.choices.map((choice, i) => (
                      <div key={i} className="space-y-1 rounded-xl bg-white p-2 dark:bg-card-dark">
                        <div className="flex items-center gap-2">
                          <input type="radio" name="correct" checked={Boolean(choice.correct)} onChange={() => set({ choices: item.choices.map((c, j) => ({ ...c, correct: j === i })) })} className="h-4 w-4 accent-teal-500" aria-label={t('admin.pool.markRight', { n: i + 1 })} />
                          <input value={choice.text} onChange={(e) => set({ choices: item.choices.map((c, j) => (j === i ? { ...c, text: e.target.value } : c)) })} className={input} placeholder={t('admin.pool.fields.choiceText')} aria-label={t('admin.pool.option', { n: i + 1 })} />
                        </div>
                        <input value={choice.outcome ?? ''} onChange={(e) => set({ choices: item.choices.map((c, j) => (j === i ? { ...c, outcome: e.target.value } : c)) })} className={input} placeholder={t('admin.pool.fields.outcome')} aria-label={t('admin.pool.fields.outcome')} />
                      </div>
                    ))}
                    {item.choices.length < 4 && (
                      <button type="button" onClick={() => set({ choices: [...item.choices, { text: '', correct: false, outcome: '' }] })} className="text-sm font-bold text-brand-ink">
                        + {t('admin.pool.addOption')}
                      </button>
                    )}
                  </fieldset>
                )}
                {item.type !== 'scenario' && field(t('admin.pool.fields.explain'), 'explain', true)}
                {item.type === 'mc' && field(t('admin.pool.fields.hint'), 'hint')}
              </>
            ) : (
              <label className="block text-sm font-bold">
                {t('admin.pool.json')}
                <textarea value={json} onChange={(e) => changeJson(e.target.value)} rows={16} spellCheck={false} className={`${input} mt-1 font-mono text-xs`} />
                {jsonError && <span className="text-xs text-alert">{jsonError}</span>}
              </label>
            )}
          </div>

          <div>
            <p className="mb-2 text-xs font-extrabold text-slate-500">{t('admin.pool.preview')}</p>
            <div className="rounded-2xl border-[1.5px] border-dashed border-slate-300 p-4 dark:border-line-strong">
              <Preview key={JSON.stringify(item)} item={item} />
            </div>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button type="button" onClick={save} disabled={Boolean(error) || Boolean(jsonError)} className={primaryButton}>
            {t('admin.pool.save')}
          </button>
          <button type="button" onClick={onClose} className={secondaryButton}>{t('report.cancel')}</button>
          {error && <span className="text-sm font-semibold text-alert">{t(`admin.pool.errors.${error}`)}</span>}
          {entry?.source === 'built-in' && (
            <span className="w-full text-xs text-muted">{t('admin.pool.languageNote', { language: languages.find((l) => l.code === language)?.label ?? language })}</span>
          )}
          {entry?.source === 'built-in' && entry.edited && (
            <button
              type="button"
              className="ml-auto text-sm font-bold text-alert"
              onClick={() => {
                setConfig((c) => {
                  // Undo the rewrite in this language (or an older one made for every language).
                  const overrides = { ...c.questions.overrides }
                  const current = { ...overrides[entry.id] }
                  if (current.items?.[language]) {
                    const { [language]: _undone, ...others } = current.items
                    void _undone
                    current.items = others
                  } else delete current.item
                  overrides[entry.id] = current
                  return { ...c, questions: { ...c.questions, overrides } }
                })
                onClose()
              }}
            >
              {t('admin.pool.restore')}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

// ---------- The pool ----------
export default function AdminPool() {
  const { t, language } = useI18n()
  const config = useAdmin()
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const topic = params.get('topic') ?? (q.includes('/') ? q.split('/')[0] : TRACKS[0].units[0].id)
  const [type, setType] = useState('all')
  const [status, setStatus] = useState('all')
  const [sort, setSort] = useState('order')
  const [editing, setEditing] = useState(null) // an entry, or 'new'
  const [message, setMessage] = useState('')

  // config is a dependency so the list updates after every change.
  // Worked out on every draw (fast enough), so edits show up straight away.
  void config
  const pool = poolFor(topic, language)
  const counts = Object.fromEntries(TRACKS.flatMap((track) => track.units).map((unit) => [unit.id, poolFor(unit.id).length]))

  const query = q.trim().toLowerCase()
  let rows = pool.filter(
    (entry) =>
      (type === 'all' || entry.item.type === type) &&
      (status === 'all' || entry.status === status) &&
      (!query || entry.id.toLowerCase().includes(query) || questionText(entry.item).toLowerCase().includes(query)),
  )
  if (sort === 'rating') rows = [...rows].sort((a, b) => a.rating - b.rating)
  if (sort === 'ratingDesc') rows = [...rows].sort((a, b) => b.rating - a.rating)

  const setParam = (key, value) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  const selectTopic = (unitId) => {
    const next = new URLSearchParams(params)
    next.set('topic', unitId)
    next.delete('q')
    setParams(next, { replace: true })
  }

  function quickSet(entry, changes) {
    if (entry.source === 'custom') {
      const id = entry.id.split('/')[2]
      setConfig((c) => ({ ...c, questions: { ...c.questions, custom: c.questions.custom.map((x) => (x.id === id ? { ...x, ...changes } : x)) } }))
    } else {
      setConfig((c) => ({ ...c, questions: { ...c.questions, overrides: { ...c.questions.overrides, [entry.id]: { ...c.questions.overrides[entry.id], ...changes } } } }))
    }
  }

  function remove(entry) {
    if (!window.confirm(t('admin.pool.deleteConfirm'))) return
    const id = entry.id.split('/')[2]
    setConfig((c) => ({ ...c, questions: { ...c.questions, custom: c.questions.custom.filter((x) => x.id !== id) } }))
  }

  function exportTopic() {
    const data = { topic, questions: pool.map(({ id, source, item, rating, status: s }) => ({ id, source, rating, status: s, item })) }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `pool-${topic}.json`
    link.click()
    URL.revokeObjectURL(link.href)
  }

  // Import: questions without a valid item are skipped; all imported ones become drafts.
  function importTopic(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    file.text().then((text) => {
      try {
        const data = JSON.parse(text)
        const list = (Array.isArray(data) ? data : data.questions ?? []).map((q) => q.item ?? q).filter((item) => item?.type && !validate(item))
        setConfig((c) => {
          let nextId = c.questions.nextId
          const added = list.map((item) => ({ id: `c${nextId++}`, unitId: topic, item, rating: defaultRating(topic, item), status: 'draft' }))
          return { ...c, questions: { ...c.questions, nextId, custom: [...c.questions.custom, ...added] } }
        })
        setMessage(t('admin.pool.imported', { n: list.length }))
      } catch {
        setMessage(t('admin.backup.badFile'))
      }
    })
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">{t('admin.pool.intro')}</p>

      {/* Topics */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label={t('admin.pool.topics')}>
        {TRACKS.flatMap((track) => track.units).map((unit) => {
          const theme = themeOf(unit.id)
          const Icon = theme.icon
          return (
            <button
              key={unit.id}
              type="button"
              role="tab"
              aria-selected={unit.id === topic}
              onClick={() => selectTopic(unit.id)}
              className={`flex items-center gap-1.5 rounded-full border-[1.5px] px-3 py-1 text-sm font-bold ${unit.id === topic ? `border-transparent ${theme.solid} text-white` : 'border-line-strong'}`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" /> {t(`learn.units.${unit.id}.title`)} <span className="opacity-70">{counts[unit.id]}</span>
            </button>
          )
        })}
      </div>

      {/* Tools */}
      <div className="flex flex-wrap gap-2">
        <input value={q} onChange={(e) => setParam('q', e.target.value)} placeholder={t('admin.pool.search')} className={`${input} min-w-48 flex-1`} aria-label={t('admin.pool.search')} />
        <select value={type} onChange={(e) => setType(e.target.value)} className={`${input} w-auto`} aria-label={t('admin.pool.type')}>
          <option value="all">{t('admin.pool.allTypes')}</option>
          {TYPES.map((x) => <option key={x} value={x}>{t(`admin.pool.types.${x}`)}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className={`${input} w-auto`} aria-label={t('admin.pool.status')}>
          <option value="all">{t('admin.pool.allStatuses')}</option>
          {STATUSES.map((x) => <option key={x} value={x}>{t(`admin.pool.statuses.${x}`)}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className={`${input} w-auto`} aria-label={t('admin.pool.sort')}>
          <option value="order">{t('admin.pool.sortOrder')}</option>
          <option value="rating">{t('admin.pool.sortEasy')}</option>
          <option value="ratingDesc">{t('admin.pool.sortHard')}</option>
        </select>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={primaryButton} onClick={() => setEditing('new')}>
          <Plus className="h-4 w-4" aria-hidden="true" /> {t('admin.pool.add')}
        </button>
        <button type="button" className={secondaryButton} onClick={exportTopic}>
          <Download className="h-4 w-4" aria-hidden="true" /> {t('admin.pool.export')}
        </button>
        <label className={`${secondaryButton} cursor-pointer`}>
          <Upload className="h-4 w-4" aria-hidden="true" /> {t('admin.pool.import')}
          <input type="file" accept="application/json,.json" onChange={importTopic} className="sr-only" />
        </label>
        <span className="text-sm text-slate-500">{t('admin.pool.showing', { n: rows.length, total: pool.length })}</span>
        {message && <span className="text-sm font-bold" role="status">{message}</span>}
      </div>

      {/* Questions */}
      <ul className="space-y-2">
        {rows.map((entry) => (
          <li key={entry.id}>
            <Card className={`flex flex-wrap items-center gap-3 p-3 ${entry.status !== 'published' ? 'opacity-70' : ''}`}>
              <span className="w-20 shrink-0 rounded-lg bg-slate-100 px-2 py-1 text-center text-xs font-extrabold uppercase dark:bg-midnight">{t(`admin.pool.types.${entry.item.type}`)}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{questionText(entry.item) || '—'}</p>
                <p className="font-mono text-xs text-slate-500">
                  {entry.id} {entry.source === 'custom' && `• ${t('admin.pool.custom')}`} {entry.edited && `• ${t('admin.pool.edited')}`}
                </p>
              </div>
              <label className="flex items-center gap-1 text-xs font-bold">
                {t('admin.pool.rating')}
                <input
                  type="number"
                  step={25}
                  min={100}
                  max={3000}
                  defaultValue={entry.rating}
                  key={`${entry.id}-${entry.rating}`}
                  onBlur={(e) => Number(e.target.value) !== entry.rating && quickSet(entry, { rating: Math.max(100, Math.min(3000, Math.round(Number(e.target.value) || entry.rating))) })}
                  className="w-20 rounded-lg border-[1.5px] border-slate-300 bg-white px-2 py-1 text-sm dark:border-line-strong dark:bg-midnight"
                />
              </label>
              <select value={entry.status} onChange={(e) => quickSet(entry, { status: e.target.value })} className="rounded-lg border-[1.5px] border-slate-300 bg-white px-2 py-1 text-xs font-bold dark:border-line-strong dark:bg-midnight" aria-label={t('admin.pool.statusOf', { id: entry.id })}>
                {STATUSES.map((x) => <option key={x} value={x}>{t(`admin.pool.statuses.${x}`)}</option>)}
              </select>
              <button type="button" onClick={() => setEditing(entry)} className="rounded-lg p-2 text-brand-dark hover:bg-brand/10 dark:text-brand" aria-label={t('admin.pool.edit', { id: entry.id })}>
                <Pencil className="h-4 w-4" />
              </button>
              {entry.source === 'custom' && (
                <button type="button" onClick={() => remove(entry)} className="rounded-lg p-2 text-alert hover:bg-alert/10" aria-label={t('admin.pool.delete', { id: entry.id })}>
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </Card>
          </li>
        ))}
      </ul>

      {editing && <Editor entry={editing === 'new' ? null : editing} unitId={topic} onClose={() => setEditing(null)} />}
    </div>
  )
}
