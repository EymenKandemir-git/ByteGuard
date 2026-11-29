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

import { findUnit, stepKey } from '../data/units.js'
import en from './en.json'
import tr from './tr.json'

const CONTENT = { en, tr }

const CHECKPOINT_SIZE = 8

// Returns a shuffled copy of a list.
export function shuffle(list) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

// The raw items of one step, plus whether they are in the asked language.
function rawItems(language, unitId, stepId) {
  const own = CONTENT[language]?.[unitId]?.[stepId]
  if (own) return { items: own, translated: true }
  return { items: en[unitId]?.[stepId] ?? [], translated: language === 'en' }
}

// Gets an item ready to show: gives it an id and shuffles the answer choices.
function prepare(item, id) {
  const ready = { ...item, id }
  if (item.type === 'mc' || item.type === 'fill') {
    ready.choices = shuffle(item.options.map((text, index) => ({ text, correct: index === item.answer })))
    ready.correctText = item.options[item.answer]
  }
  if (item.type === 'match') ready.rightOrder = shuffle(item.pairs.map((pair) => pair[1]))
  return ready
}

const isQuestion = (item) => item.type !== 'info'

// One lesson (or lab, or threat check), in order.
export function buildLesson(language, unitId, stepId) {
  const { items, translated } = rawItems(language, unitId, stepId)
  return { items: items.map((item, index) => prepare(item, `${stepKey(unitId, stepId)}/${index}`)), translated }
}

// A unit checkpoint: random questions from the unit's lessons and labs.
export function buildCheckpoint(language, unitId) {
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
  return { items: shuffle(questions).slice(0, CHECKPOINT_SIZE), translated }
}

// Finds questions by their ids (used by the Practice Hub).
export function buildFromIds(language, ids) {
  let translated = true
  const items = ids
    .map((id) => {
      const [unitId, stepId, index] = id.split('/')
      const { items: raw, translated: ok } = rawItems(language, unitId, stepId)
      translated = translated && ok
      const item = raw[Number(index)]
      return item && isQuestion(item) ? prepare(item, id) : null
    })
    .filter(Boolean)
  return { items, translated }
}

// The ids of every question in the finished steps (for "review" practice).
export function questionIds(completedKeys) {
  return completedKeys.flatMap((key) => {
    const [unitId, stepId] = key.split('/')
    return (en[unitId]?.[stepId] ?? [])
      .map((item, index) => (isQuestion(item) ? `${key}/${index}` : null))
      .filter(Boolean)
  })
}

// The teaching cards of one step (used by the Guidebook and Threat page).
export function infoCards(language, unitId, stepId) {
  return rawItems(language, unitId, stepId).items.filter((item) => item.type === 'info')
}
