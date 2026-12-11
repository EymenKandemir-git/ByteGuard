// Lesson content: the teaching cards and questions of every lesson.
//
// The text lives in one JSON file per language (en.json, tr.json, ...), shaped
//   { "<unitId>": { "<stepId>": [ item, item, ... ] } }
// Every language must have the SAME items in the SAME order, because a
// question is identified by its position ("accounts/reuse/2").
// If a lesson isn't translated yet, the English version is used.
//
// Item types:
//   info   { title, text }                          a teaching card
//   mc     { question, options[], answer, explain } multiple choice (answer = index)
//   fill   { sentence, options[], answer, explain } "___" in the sentence is the gap
//   tf     { statement, answer: true/false, explain }
//   match  { prompt, pairs: [[left, right], ...] }  tap the pairs that belong together
//   build  { prompt, tokens[], distractors[], explain }   tap word tiles in the right order
//   order  { prompt, items[], explain }                   put steps in the right order
//   inspect { prompt, parts: [{ field, text, bad, why }] } tap the suspicious parts of an email/SMS
//          (field: from | to | subject | body | link | attachment | sms)
//   spot   { prompt, kind: code|log, lines[], bad: [line indexes], explain }
//   scenario { story, question, choices: [{ text, correct, outcome }] }

import { getConfig } from '../admin/store.js'
import { TRACKS, findUnit, stepKey } from '../data/units.js'
import en from './en.json'

// English is built in (every other language falls back to it). The other
// languages are big files, so they are downloaded only when someone picks
// that language (see I18nProvider).
const CONTENT = { en }
const LOADERS = {
  tr: () => import('./tr.json'),
  fr: () => import('./fr.json'),
  de: () => import('./de.json'),
  es: () => import('./es.json'),
  ru: () => import('./ru.json'),
}

// True when the lessons of this language can be shown right away.
export const lessonsReady = (language) => Boolean(CONTENT[language]) || !LOADERS[language]

// Downloads the lessons of a language (does nothing if they are already here).
export async function loadLessons(language) {
  if (lessonsReady(language)) return
  CONTENT[language] = (await LOADERS[language]()).default
}

const CHECKPOINT_SIZE = 12 // curriculum: 12-15 mixed exercises per checkpoint

// Returns a shuffled copy of a list.
export function shuffle(list) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

// ---------- The question pool (Admin > Question pool) ----------
// Every question has a difficulty rating, like puzzles in chess: a new learner
// starts at 800, an easy true/false is about 600, a hard "spot the bad line" in
// a specialist unit about 1550. Admins can change a rating, put a question in
// "draft" or "disabled" (it is then left out everywhere), rewrite it, or add
// new questions to any topic. Admin-made questions have ids "<unit>/custom/<id>".
// A rewrite of a built-in question is saved per language (override.items.tr…),
// so fixing the Turkish text doesn't replace the French one. (Older saves have
// one override.item for every language; it still works.)
const TYPE_RATING = { tf: 600, mc: 800, fill: 850, match: 900, scenario: 1000, build: 1000, order: 1050, inspect: 1100, spot: 1150 }
const STAGE_BONUS = { explorer: 0, practitioner: 200, specialist: 400 }

export function defaultRating(unitId, item) {
  const stage = findUnit(unitId)?.unit.stage ?? 'explorer'
  return (TYPE_RATING[item.type] ?? 800) + STAGE_BONUS[stage] + ((item.options?.length ?? 0) > 3 ? 50 : 0)
}

const overrideOf = (id) => getConfig().questions.overrides[id]
// The admin's rewrite of a built-in question in this language, if any.
export const editedItem = (id, language) => overrideOf(id)?.items?.[language] ?? overrideOf(id)?.item
const customOf = (unitId) => getConfig().questions.custom.filter((question) => question.unitId === unitId)
const customId = (question) => `${question.unitId}/custom/${question.id}`

// 'published' | 'draft' | 'disabled'. Only published questions reach learners.
function statusOf(id) {
  const [unitId, stepId, index] = id.split('/')
  if (stepId === 'custom') return customOf(unitId).find((question) => question.id === index)?.status ?? 'disabled'
  return overrideOf(id)?.status ?? 'published'
}
export const isLive = (id) => statusOf(id) === 'published'

// Every question of a topic (unit), with its rating and status, for the admin
// panel and the puzzles. The item is the one in this language (with admin edits).
export function poolFor(unitId, language = 'en') {
  const steps = findUnit(unitId)?.unit.steps ?? []
  const builtIn = steps.flatMap((step) =>
    (en[unitId]?.[step.id] ?? []).map((raw, index) => {
      const id = `${unitId}/${step.id}/${index}`
      const edited = editedItem(id, language)
      const item = edited ?? CONTENT[language]?.[unitId]?.[step.id]?.[index] ?? raw
      return { id, unitId, stepId: step.id, source: 'built-in', item, edited: Boolean(edited), rating: overrideOf(id)?.rating ?? defaultRating(unitId, raw), status: statusOf(id) }
    }),
  )
  const custom = customOf(unitId).map((question) => ({
    id: customId(question),
    unitId,
    stepId: 'custom',
    source: 'custom',
    item: question.item,
    rating: question.rating ?? defaultRating(unitId, question.item),
    status: question.status,
  }))
  return [...builtIn, ...custom].filter((entry) => entry.item.type !== 'info')
}

export const allTopics = () => TRACKS.flatMap((track) => track.units.map((unit) => unit.id))

// The raw items of one step, plus whether they are in the asked language.
// Admin rewrites replace the item in their own language.
function rawItems(language, unitId, stepId) {
  if (stepId === 'custom') return { items: [], translated: true }
  const own = CONTENT[language]?.[unitId]?.[stepId]
  const base = own ?? en[unitId]?.[stepId] ?? []
  const items = base.map((item, index) => editedItem(`${unitId}/${stepId}/${index}`, language) ?? item)
  return { items, translated: Boolean(own) || language === 'en' }
}

// Gets an item ready to show: gives it an id and shuffles the answer choices.
export function prepare(item, id) {
  const ready = { ...item, id }
  if (item.type === 'mc' || item.type === 'fill') {
    ready.choices = shuffle(item.options.map((text, index) => ({ text, correct: index === item.answer })))
    ready.correctText = item.options[item.answer]
  }
  if (item.type === 'match') ready.rightOrder = shuffle(item.pairs.map((pair) => pair[1]))
  if (item.type === 'scenario') ready.choices = shuffle(item.choices)
  if (item.type === 'build' || item.type === 'order') {
    ready.answerTexts = item.type === 'build' ? item.tokens : item.items
    const pieces = [...ready.answerTexts, ...(item.distractors ?? [])].map((text) => ({ text }))
    // Shuffle until the tiles are not already in the right order.
    let pool = shuffle(pieces)
    for (let tries = 0; tries < 5 && pool.slice(0, ready.answerTexts.length).every((p, i) => p.text === ready.answerTexts[i]); tries++) {
      pool = shuffle(pieces)
    }
    ready.pool = pool
  }
  return ready
}

const isQuestion = (item) => item.type !== 'info'

// One lesson (or lab, or threat check), in order.
export function buildLesson(language, unitId, stepId) {
  const { items, translated } = rawItems(language, unitId, stepId)
  const prepared = items.map((item, index) => prepare(item, `${stepKey(unitId, stepId)}/${index}`))
  return { items: prepared.filter((item) => item.type === 'info' || isLive(item.id)), translated }
}

// The admin-made questions of a unit that are published, ready to show.
function customQuestions(unitId) {
  return customOf(unitId)
    .filter((question) => question.status === 'published')
    .map((question) => prepare(question.item, customId(question)))
}

// A unit checkpoint: random questions from the unit's lessons and labs.
export function buildCheckpoint(language, unitId, size = CHECKPOINT_SIZE) {
  const found = findUnit(unitId)
  if (!found) return { items: [], translated: true }
  let translated = true
  const questions = found.unit.steps
    .filter((step) => step.type !== 'checkpoint')
    .flatMap((step) => {
      const lesson = buildLesson(language, unitId, step.id)
      translated = translated && lesson.translated
      return lesson.items.filter(isQuestion)
    })
  return { items: shuffle([...questions, ...customQuestions(unitId)]).slice(0, size), translated }
}

// Finds questions by their ids (used by the Practice Hub).
export function buildFromIds(language, ids) {
  let translated = true
  const items = ids
    .map((id) => {
      const [unitId, stepId, index] = id.split('/')
      if (!isLive(id)) return null
      if (stepId === 'custom') {
        const question = customOf(unitId).find((entry) => entry.id === index)
        return question ? prepare(question.item, id) : null
      }
      const { items: raw, translated: ok } = rawItems(language, unitId, stepId)
      translated = translated && ok
      const item = raw[Number(index)]
      return item && isQuestion(item) ? prepare(item, id) : null
    })
    .filter(Boolean)
  return { items, translated }
}

// The ids of every question in the given steps (for "review" practice).
// types: only keep these item types (e.g. ['spot', 'inspect']).
// Published admin-made questions are added once for every unit that appears.
export function questionIds(completedKeys, types = null) {
  const wanted = (item) => isQuestion(item) && (!types || types.includes(item.type))
  const builtIn = completedKeys.flatMap((key) => {
    const [unitId, stepId] = key.split('/')
    return (en[unitId]?.[stepId] ?? [])
      .map((item, index) => (wanted(editedItem(`${key}/${index}`, 'en') ?? item) && isLive(`${key}/${index}`) ? `${key}/${index}` : null))
      .filter(Boolean)
  })
  const units = [...new Set(completedKeys.map((key) => key.split('/')[0]))]
  const custom = units.flatMap((unitId) => customOf(unitId).filter((q) => q.status === 'published' && wanted(q.item)).map(customId))
  return [...builtIn, ...custom]
}

// Questions for a quiz (exam / placement) from some units, without match pairs
// (they give feedback while you tap). Returns prepared items.
export function quizQuestions(language, unitIds, size) {
  const keys = unitIds.flatMap((unitId) => findUnit(unitId)?.unit.steps.map((step) => stepKey(unitId, step.id)) ?? [])
  const ids = shuffle(questionIds(keys).filter((id) => {
    const [unitId, stepId, index] = id.split('/')
    const item = stepId === 'custom' ? customOf(unitId).find((q) => q.id === index)?.item : editedItem(id, 'en') ?? en[unitId][stepId][Number(index)]
    return item && item.type !== 'match'
  }))
  return buildFromIds(language, ids.slice(0, size))
}

// The teaching cards of one step (used by the Guidebook and Threat page).
export function infoCards(language, unitId, stepId) {
  return rawItems(language, unitId, stepId).items.filter((item) => item.type === 'info')
}

// Picks the next puzzle: a published question from these topics whose rating is
// close to the learner's (with a little randomness), not seen recently.
export function pickPuzzle(language, topics, target, recent = []) {
  const pool = topics.flatMap((topic) => poolFor(topic)).filter((entry) => entry.status === 'published' && entry.item.type !== 'match')
  const fresh = pool.filter((entry) => !recent.includes(entry.id))
  const candidates = fresh.length ? fresh : pool
  if (!candidates.length) return null
  const scored = candidates.map((entry) => ({ entry, score: Math.abs(entry.rating - target) + Math.random() * 200 }))
  scored.sort((a, b) => a.score - b.score)
  const { entry } = scored[0]
  const item = buildFromIds(language, [entry.id]).items[0]
  return item ? { entry, item } : null
}
