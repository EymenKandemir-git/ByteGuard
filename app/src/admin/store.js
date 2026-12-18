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
// With the ByteGuard server (the normal case) the settings live on the server:
// every visitor downloads them when the app opens, and only an account with the
// admin role may save them (the server checks it). This browser keeps a copy
// so the app also starts without the server.
// Without the server (VITE_API=off) the settings are kept in this browser only
// and a PIN stops casual visitors. That PIN is not real security.
import { useSyncExternalStore } from 'react'
import { API_ENABLED } from '../config.js'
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
  saveToServer()
}

export function resetConfig() {
  localStorage.removeItem(STORAGE_KEY)
  config = read()
  for (const listener of listeners) listener()
  saveToServer()
}

// ---------- The server copy ----------
// 'idle' | 'saving' | 'saved' | 'error' | 'notAdmin', shown in the admin panel.
let serverStatus = 'idle'
const statusListeners = new Set()
function setStatus(next) {
  serverStatus = next
  for (const listener of statusListeners) listener()
}
export function useServerStatus() {
  return useSyncExternalStore(
    (listener) => (statusListeners.add(listener), () => statusListeners.delete(listener)),
    () => serverStatus,
  )
}

// Changes are sent half a second after the last edit (typing makes many).
let saveTimer
async function sendAdminConfig() {
  if (!API_ENABLED) return
  const { pinHash: _pin, ...rest } = config
  try {
    const res = await fetch('/api/admin/config', {
      method: 'PUT',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ config: rest }),
    })
    setStatus(res.ok ? 'saved' : res.status === 401 || res.status === 403 ? 'notAdmin' : 'error')
  } catch {
    setStatus('error')
  }
}
function saveToServer() {
  if (!API_ENABLED) return
  clearTimeout(saveTimer)
  setStatus('saving')
  saveTimer = setTimeout(sendAdminConfig, 500)
}
export async function flushAdminSave() {
  clearTimeout(saveTimer)
  await sendAdminConfig()
}

// When the app opens: download the settings every visitor should see.
// The learning rules are read once when the app starts, so if they changed
// the page restarts one time to use the new ones.
if (API_ENABLED) {
  fetch('/api/admin/config', { credentials: 'same-origin' })
    .then((res) => (res.ok ? res.json() : null))
    .then((answer) => {
      if (!answer?.config) return
      const before = JSON.stringify(config.rules ?? {})
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...answer.config, pinHash: config.pinHash ?? null }))
      config = read()
      for (const listener of listeners) listener()
      const marker = String(answer.updatedAt)
      if (JSON.stringify(config.rules ?? {}) !== before && sessionStorage.getItem('admin-rules-loaded') !== marker) {
        sessionStorage.setItem('admin-rules-loaded', marker)
        window.location.reload()
      }
    })
    .catch(() => {}) // no server: keep the copy in this browser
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
