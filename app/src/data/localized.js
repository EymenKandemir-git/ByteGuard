// Translated versions of the texts that live inside data files.
// The English originals stay in data/*.js. Each other language can have a file
// in data/translations/<language>.js that replaces texts by id (or position).
// Anything a translation leaves out falls back to English automatically.
// The files are downloaded only when that language is picked.
import { useEffect, useState } from 'react'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { CAREERS } from './careers.js'
import { CHEAT_SHEETS } from './cheatSheets.js'
import { SNIPPETS } from './codeLab.js'
import { CTF } from './ctf.js'
import { GLOSSARY } from './glossary.js'
import { SAMPLE } from './malwareLab.js'
import { INTERVIEW, RESUME_BULLETS } from './interview.js'
import { MESSAGES } from './phishOrLegit.js'

// Finds every data/translations/*.js file: "./translations/tr.js" -> "tr"
const LOADERS = Object.fromEntries(
  Object.entries(import.meta.glob('./translations/*.js')).map(([path, load]) => [path.match(/(\w+)\.js$/)[1], load]),
)
const CACHE = { en: {} }

// Returns the translation object for the current language ({} for English
// or while the file is still loading).
function useDataTexts() {
  const { language } = useI18n()
  const [, setLoaded] = useState(0)
  useEffect(() => {
    if (CACHE[language] || !LOADERS[language]) return
    let current = true
    LOADERS[language]().then((module) => {
      CACHE[language] = module.default
      if (current) setLoaded((n) => n + 1)
    })
    return () => {
      current = false
    }
  }, [language])
  return CACHE[language] ?? {}
}

// Copies only the fields the translation actually has.
function merge(base, extra, fields) {
  if (!extra) return base
  const copy = { ...base }
  for (const field of fields) if (extra[field] != null) copy[field] = extra[field]
  return copy
}

export function useGlossary() {
  const tx = useDataTexts().glossary
  return GLOSSARY.map((entry) => (tx?.[entry.id] ? { ...entry, term: tx[entry.id][0], text: tx[entry.id][1] } : entry))
}

// Phish or Legit: translations are listed in the same order as MESSAGES.
export function usePhishMessages() {
  const tx = useDataTexts().phish
  return MESSAGES.map((message, index) => {
    const row = tx?.[index]
    if (!row) return message
    return { ...message, from: row[0] ?? message.from, text: row[1], why: row[2] }
  })
}

export function useCtf() {
  const tx = useDataTexts().ctf
  return CTF.map((challenge) => {
    const extra = tx?.[challenge.id]
    if (!extra) return challenge
    return {
      ...merge(challenge, extra, ['title', 'story', 'hint', 'lesson']),
      artifact: merge(challenge.artifact, extra, ['label', 'visible', 'posts']),
    }
  })
}

export function useCareers() {
  const tx = useDataTexts().careers
  return CAREERS.map((career) => merge(career, tx?.[career.id], ['title', 'text', 'day']))
}

export function useInterview() {
  const tx = useDataTexts().interview
  return INTERVIEW.map((question) => merge(question, tx?.[question.id], ['q', 'points']))
}

export function useResumeBullets() {
  const tx = useDataTexts().resume
  return { ...RESUME_BULLETS, ...tx }
}

export function useSnippets() {
  const tx = useDataTexts().code
  return SNIPPETS.map((snippet) => merge(snippet, tx?.[snippet.id], ['name', 'tip', 'explain']))
}

export function useCheatSheets() {
  return useDataTexts().cheatSheets ?? CHEAT_SHEETS
}

// Malware lab: the file details panel (name and hash stay the same).
export function useMalwareSample() {
  return { ...SAMPLE, ...useDataTexts().malware }
}
