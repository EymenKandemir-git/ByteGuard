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

import { findUnit, stepKey } from '../data/units.js'
import en from './en.json'
import tr from './tr.json'

const CONTENT = { en, tr }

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
  return { items: items.map((item, index) => prepare(item, `${stepKey(unitId, stepId)}/${index}`)), translated }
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
  return { items: shuffle(questions).slice(0, size), translated }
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

// The ids of every question in the given steps (for "review" practice).
// types: only keep these item types (e.g. ['spot', 'inspect']).
export function questionIds(completedKeys, types = null) {
  return completedKeys.flatMap((key) => {
    const [unitId, stepId] = key.split('/')
    return (en[unitId]?.[stepId] ?? [])
      .map((item, index) => (isQuestion(item) && (!types || types.includes(item.type)) ? `${key}/${index}` : null))
      .filter(Boolean)
  })
}

// Questions for a quiz (exam / placement) from some units, without match pairs
// (they give feedback while you tap). Returns prepared items.
export function quizQuestions(language, unitIds, size) {
  const keys = unitIds.flatMap((unitId) => findUnit(unitId)?.unit.steps.map((step) => stepKey(unitId, step.id)) ?? [])
  const ids = shuffle(questionIds(keys).filter((id) => {
    const [unitId, stepId, index] = id.split('/')
    return en[unitId][stepId][Number(index)].type !== 'match'
  }))
  return buildFromIds(language, ids.slice(0, size))
}

// The teaching cards of one step (used by the Guidebook and Threat page).
export function infoCards(language, unitId, stepId) {
  return rawItems(language, unitId, stepId).items.filter((item) => item.type === 'info')
}
