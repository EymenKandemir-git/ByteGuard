// The translation system.
//
// How it works:
// 1. All the text in the app lives in JSON files, one per language (./locales).
// 2. Components never write text directly. They call t('nav.learn'), and t()
//    looks up "learn" inside "nav" in the current language's file.
// 3. If a translation is missing, we fall back to English so nothing is blank.
// 4. The chosen language is saved in the browser (localStorage), so it is
//    remembered the next time the app opens.

import { createContext, useContext, useEffect, useState } from 'react'
import { textOverride, useAdmin } from '../admin/store.js'
import { DEFAULT_LANGUAGE, LANGUAGES } from '../config.js'
import { lessonsReady, loadLessons } from '../content/index.js'
import en from './locales/en.json'

// English is built in (it is also the fallback). The other languages are
// downloaded only when someone picks them, so the first visit loads less.
const LOADERS = {
  tr: () => import('./locales/tr.json'),
  ru: () => import('./locales/ru.json'),
  fr: () => import('./locales/fr.json'),
  de: () => import('./locales/de.json'),
  es: () => import('./locales/es.json'),
}
const DICTIONARIES = { en }
const KNOWN = new Set(['en', ...Object.keys(LOADERS)])
const STORAGE_KEY = 'language'

// Pick the starting language: the saved choice first, then the browser's language.
function detectLanguage() {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved && KNOWN.has(saved)) return saved

  for (const browserLang of navigator.languages ?? []) {
    const code = browserLang.slice(0, 2).toLowerCase() // "tr-TR" -> "tr"
    if (KNOWN.has(code)) return code
  }
  return DEFAULT_LANGUAGE
}

// Find "a.b.c" inside a nested object. Returns undefined if any part is missing.
function lookup(dictionary, key) {
  return key.split('.').reduce((obj, part) => obj?.[part], dictionary)
}

const I18nContext = createContext(null)

const isReady = (code) => Boolean(DICTIONARIES[code]) && lessonsReady(code)

export function I18nProvider({ children }) {
  // "wanted" is the language that was picked. "language" is the one on screen:
  // it only switches once that language's files (texts + lessons) have arrived,
  // so the app never shows a half-translated page.
  const [wanted, setWanted] = useState(detectLanguage)
  const [previous, setPrevious] = useState(null) // shown while the picked one downloads
  const [, setLoaded] = useState(0) // bumps when the files arrive
  const language = isReady(wanted) ? wanted : previous

  function setLanguage(next) {
    setPrevious(language)
    setWanted(next)
  }

  // Download the language files the first time they are needed.
  useEffect(() => {
    if (isReady(wanted)) return
    let current = true
    const texts = DICTIONARIES[wanted] ? null : LOADERS[wanted]().then((module) => (DICTIONARIES[wanted] = module.default))
    Promise.all([texts, loadLessons(wanted)])
      .then(() => current && setLoaded((n) => n + 1))
      .catch(() => current && setPrevious((shown) => shown ?? 'en')) // offline and never loaded: fall back to English
    return () => {
      current = false
    }
  }, [wanted])

  // Whenever the language changes: save it and tell the browser
  // (screen readers use the <html lang="..."> attribute to pronounce words correctly).
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, wanted)
    if (language) document.documentElement.lang = language
  }, [wanted, language])

  // t('rail.nextRank', { xp: 500, rank: 'Scout' }) fills in {xp} and {rank}.
  // Admin text changes (Admin > Texts) win over the translation files.
  const adminConfig = useAdmin()
  function t(key, values = {}) {
    const found = textOverride(language, key, adminConfig) ?? lookup(DICTIONARIES[language], key) ?? lookup(en, key) ?? key
    const text = typeof found === 'string' ? found : key
    return text.replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match)
  }

  // Numbers are written differently per language: 1,240 (en) / 1.240 (tr, de).
  function formatNumber(number) {
    return number.toLocaleString(language)
  }

  // A saved day ("2026-12-13") written the way the language does: 13 Dec 2026 / 13 Ara 2026 / 13.12.2026...
  function formatDate(day, options = { day: 'numeric', month: 'short', year: 'numeric' }) {
    const date = new Date(`${day}T12:00:00`)
    return Number.isNaN(date.getTime()) ? String(day ?? '') : date.toLocaleDateString(language, options)
  }

  // The very first visit in a not-yet-downloaded language waits a moment for its files.
  if (!language) return null

  return (
    <I18nContext.Provider value={{ language, setLanguage, t, formatNumber, formatDate, languages: LANGUAGES }}>
      {children}
    </I18nContext.Provider>
  )
}

// Any component can call useI18n() to get t() and the language controls.
export function useI18n() {
  return useContext(I18nContext)
}
