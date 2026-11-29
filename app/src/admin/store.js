// The admin settings: which pages and parts are shown, text changes, learning
// rules, question pool edits and the announcement banner.
//
// How it works:
// 1. defaults.json holds the settings built into the website (for everyone).
// 2. Changes made in the admin panel are saved in this browser (localStorage)
//    on top of those defaults. "Export for the website" writes a file that can
//    replace defaults.json, so the changes reach every visitor after the next build.
// 3. Every component reads the settings through the helpers below; useAdmin()
//    re-draws a component when the settings change.
//
// There is no server, so the admin PIN only stops casual visitors. It is not
// real security: anyone with access to this browser could change localStorage.
import { useSyncExternalStore } from 'react'
import DEFAULTS from './defaults.json'

const STORAGE_KEY = 'admin-v1'

// The learning rules an admin can change (values used when nothing is set).
export const RULE_DEFAULTS = {
  maxShields: 5,
  checkpointPass: 80,
  unitChestGems: 50,
  practiceSize: 8,
  examSize: 20,
  examMinutes: 15,
  puzzleStart: 800, // a new learner's puzzle rating
  puzzleK: 32, // how fast puzzle ratings move
  rushSeconds: 180,
}

const EMPTY = { pages: {}, parts: {}, units: {}, texts: {}, rules: {}, announcement: null, questions: { overrides: {}, custom: [], nextId: 1 }, pinHash: null }

function read() {
  let saved = {}
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {}
  } catch {
    saved = {}
  }
  const base = { ...EMPTY, ...DEFAULTS }
  return {
    ...base,
    ...saved,
    questions: { ...EMPTY.questions, ...base.questions, ...saved.questions },
  }
}

let config = read()
const listeners = new Set()

export function getConfig() {
  return config
}

// setConfig(c => ({ ...c, ... })): saves and tells every component.
export function setConfig(update) {
  config = typeof update === 'function' ? update(config) : update
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config))
  for (const listener of listeners) listener()
}

export function resetConfig() {
  localStorage.removeItem(STORAGE_KEY)
  config = read()
  for (const listener of listeners) listener()
}

// Another tab changed the settings: load them again.
window.addEventListener('storage', (event) => {
  if (event.key !== STORAGE_KEY) return
  config = read()
  for (const listener of listeners) listener()
})

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

// React hook: the current settings, updating live.
export function useAdmin() {
  return useSyncExternalStore(subscribe, getConfig)
}

// ---------- Small helpers used all over the app ----------
export const isPageOn = (id, c = config) => c.pages[id] !== false
export const isPartOn = (id, c = config) => c.parts[id] !== false
export const isUnitOn = (id, c = config) => c.units[id] !== false
export const rule = (name, c = config) => c.rules[name] ?? RULE_DEFAULTS[name]

// A text change for this language (or for every language, saved under "*").
export function textOverride(language, key, c = config) {
  return c.texts[language]?.[key] ?? c.texts['*']?.[key]
}

// SHA-256 of a text, in hex (for the PIN; the PIN itself is never saved).
export async function sha256(text) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('')
}
