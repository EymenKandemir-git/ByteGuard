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
import { CRISES } from './crises.js'
import { CTF } from './ctf.js'
import { GLOSSARY } from './glossary.js'
import { SAMPLE } from './malwareLab.js'
import { INTERVIEW, RESUME_BULLETS } from './interview.js'
import { MESSAGES } from './phishOrLegit.js'

// Finds every data/translations/*.js file: "./translations/tr.js" -> "tr"
const LOADERS = Object.fromEntries(
  Object.entries(import.meta.glob('./translations/*.js')).map(([path, load]) => [path.match(/(\w+)\.js$/)[1], load]),
)
const EXTRA_LOADERS = Object.fromEntries(
  Object.entries(import.meta.glob('./translations/extra/*.json')).map(([path, load]) => [path.match(/(\w+)\.json$/)[1], load]),
)
const CRISIS_LOADERS = Object.fromEntries(
  Object.entries(import.meta.glob('./translations/crises/*.json')).map(([path, load]) => [path.match(/(\w+)\.json$/)[1], load]),
)
const CACHE = { en: {} }
const EXTRA_CACHE = { en: {} }
const CRISIS_CACHE = { en: {} }

// Returns the translation object for the current language ({} for English
// or while the file is still loading).
function useDataTexts() {
  const { language } = useI18n()
  const [, setLoaded] = useState(0)
  useEffect(() => {
    let current = true
    const jobs = []
    if (!CACHE[language] && LOADERS[language]) {
      jobs.push(
        LOADERS[language]().then((module) => {
          CACHE[language] = module.default
        }),
      )
    }
    if (!EXTRA_CACHE[language] && EXTRA_LOADERS[language]) {
      jobs.push(
        EXTRA_LOADERS[language]().then((module) => {
          EXTRA_CACHE[language] = module.default ?? module
        }),
      )
    }
    if (jobs.length) {
      Promise.all(jobs).then(() => {
        if (current) setLoaded((n) => n + 1)
      })
    }
    return () => {
      current = false
    }
  }, [language])
  return { base: CACHE[language] ?? {}, extra: EXTRA_CACHE[language] ?? {} }
}

function useCrisisTexts() {
  const { language } = useI18n()
  const [, setLoaded] = useState(0)
  useEffect(() => {
    if (CRISIS_CACHE[language] || !CRISIS_LOADERS[language]) return
    let current = true
    CRISIS_LOADERS[language]().then((module) => {
      CRISIS_CACHE[language] = module.default ?? module
      if (current) setLoaded((n) => n + 1)
    })
    return () => {
      current = false
    }
  }, [language])
  return CRISIS_CACHE[language] ?? {}
}

// Copies only the fields the translation actually has.
function merge(base, extra, fields) {
  if (!extra) return base
  const copy = { ...base }
  for (const field of fields) if (extra[field] != null) copy[field] = extra[field]
  return copy
}

export function useGlossary() {
  const tx = useDataTexts().base.glossary
  return GLOSSARY.map((entry) => (tx?.[entry.id] ? { ...entry, term: tx[entry.id][0], text: tx[entry.id][1] } : entry))
}

// Phish or Legit: translations are listed in the same order as MESSAGES.
export function usePhishMessages() {
  const tx = useDataTexts().base.phish
  return MESSAGES.map((message, index) => {
    const row = tx?.[index]
    if (!row) return message
    return { ...message, from: row[0] ?? message.from, text: row[1], why: row[2] }
  })
}

export function useCtf() {
  const { base, extra } = useDataTexts()
  return CTF.map((challenge) => {
    const tx = { ...(base.ctf?.[challenge.id] ?? {}), ...(extra.ctf?.[challenge.id] ?? {}) }
    if (!Object.keys(tx).length) return challenge
    const hints = Array.isArray(tx.hints) && tx.hints.length === (challenge.hints?.length ?? 0)
      ? challenge.hints.map((h, i) => ({ ...h, text: typeof tx.hints[i] === 'string' ? tx.hints[i] : tx.hints[i]?.text ?? h.text }))
      : challenge.hints
    return {
      ...merge(challenge, tx, ['title', 'story', 'hint', 'lesson', 'writeup']),
      hints,
      artifact: merge(challenge.artifact, tx, ['label', 'visible', 'posts']),
    }
  })
}

export function useCrises() {
  const { language } = useI18n()
  const tx = useCrisisTexts()
  if (language === 'en' || !tx || !Object.keys(tx).length) return CRISES
  return CRISES.map((item) => {
    const t = tx[item.id]
    if (!t) return item
    return {
      ...item,
      title: { ...item.title, [language]: t.title ?? item.title[language] ?? item.title.en },
      intro: { ...item.intro, [language]: t.intro ?? item.intro[language] ?? item.intro.en },
      takeaway: { ...item.takeaway, [language]: t.takeaway ?? item.takeaway[language] ?? item.takeaway.en },
      stages: item.stages.map((st, si) => {
        const ts = t.stages?.[si]
        if (!ts) return st
        return {
          ...st,
          situation: { ...st.situation, [language]: ts.situation ?? st.situation[language] ?? st.situation.en },
          options: st.options.map((op, oi) => {
            const to = ts.options?.[oi]
            if (!to) return op
            return {
              ...op,
              text: { ...op.text, [language]: to.text ?? op.text[language] ?? op.text.en },
              why: { ...op.why, [language]: to.why ?? op.why[language] ?? op.why.en },
            }
          }),
        }
      }),
    }
  })
}

export function useCareers() {
  const tx = useDataTexts().base.careers
  return CAREERS.map((career) => merge(career, tx?.[career.id], ['title', 'text', 'day']))
}

export function useInterview() {
  const tx = useDataTexts().base.interview
  return INTERVIEW.map((question) => merge(question, tx?.[question.id], ['q', 'points']))
}

export function useResumeBullets() {
  const tx = useDataTexts().base.resume
  return { ...RESUME_BULLETS, ...tx }
}

export function useSnippets() {
  const tx = useDataTexts().base.code
  return SNIPPETS.map((snippet) => merge(snippet, tx?.[snippet.id], ['name', 'tip', 'explain']))
}

export function useCheatSheets() {
  const { base, extra } = useDataTexts()
  const merged = [...(Array.isArray(base.cheatSheets) ? base.cheatSheets : []), ...(Array.isArray(extra.cheatSheets) ? extra.cheatSheets : [])]
  if (!merged.length) return CHEAT_SHEETS
  const byId = new Map(merged.map((sheet) => [sheet.id, sheet]))
  return CHEAT_SHEETS.map((sheet) => byId.get(sheet.id) ?? sheet)
}

// Malware lab: the file details panel (name and hash stay the same).
export function useMalwareSample() {
  return { ...SAMPLE, ...useDataTexts().base.malware }
}
