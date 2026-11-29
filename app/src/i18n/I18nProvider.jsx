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

export function I18nProvider({ children }) {
  const [language, setLanguage] = useState(detectLanguage)
  const [, setLoaded] = useState(0) // bumps when a language file arrives

  // Download the language file the first time it is needed.
  useEffect(() => {
    if (DICTIONARIES[language] || !LOADERS[language]) return
    let current = true
    LOADERS[language]().then((module) => {
      DICTIONARIES[language] = module.default
      if (current) setLoaded((n) => n + 1)
    })
    return () => {
      current = false
    }
  }, [language])

  // Whenever the language changes: save it and tell the browser
  // (screen readers use the <html lang="..."> attribute to pronounce words correctly).
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, language)
    document.documentElement.lang = language
  }, [language])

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

  return (
    <I18nContext.Provider value={{ language, setLanguage, t, formatNumber, languages: LANGUAGES }}>
      {children}
    </I18nContext.Provider>
  )
}

// Any component can call useI18n() to get t() and the language controls.
export function useI18n() {
  return useContext(I18nContext)
}
