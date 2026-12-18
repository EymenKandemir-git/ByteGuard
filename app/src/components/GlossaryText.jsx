// Shows text with glossary words underlined. Tapping a word opens a small
// box with its meaning (in the learner's chosen language). Each word is only
// marked the first time it appears.
import { useEffect, useMemo, useRef, useState } from 'react'
import { GLOSSARY } from '../data/glossary.js'
import { useGlossary } from '../data/localized.js'

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

function Term({ word, entry }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  // Close when clicking somewhere else or pressing Escape.
  useEffect(() => {
    if (!open) return
    const onClick = (event) => !ref.current?.contains(event.target) && setOpen(false)
    const onKey = (event) => event.key === 'Escape' && setOpen(false)
    document.addEventListener('click', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('click', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <span ref={ref} className="relative inline">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="cursor-help underline decoration-brand decoration-dotted decoration-2 underline-offset-4"
      >
        {word}
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute left-0 top-full z-30 mt-2 block w-64 max-w-[calc(100vw-2rem)] animate-pop rounded-xl border border-line bg-card p-3 text-left text-sm font-normal normal-case leading-snug tracking-normal text-ink shadow-xl sm:left-1/2 sm:-translate-x-1/2"
        >
          <span className="block font-display font-extrabold text-brand-ink">{entry.term}</span>
          {entry.text}
        </span>
      )}
    </span>
  )
}

export default function GlossaryText({ text, enabled = true }) {
  const entries = useGlossary()
  const { pattern, lookup } = useMemo(() => {
    const map = new Map()
    const words = []
    const byId = new Map(entries.map((e) => [e.id, e]))
    for (const enEntry of GLOSSARY) {
      const loc = byId.get(enEntry.id) ?? enEntry
      const candidates = [loc.term, ...(loc.also ?? []), enEntry.term, ...(enEntry.also ?? [])]
      for (const raw of candidates) {
        if (!raw || raw.length < 2) continue
        const key = raw.toLowerCase()
        if (!map.has(key)) {
          map.set(key, loc)
          words.push(raw)
        }
      }
    }
    words.sort((a, b) => b.length - a.length)
    return {
      pattern: words.length ? new RegExp(`(?<![\\p{L}\\p{N}_])(${words.map(escapeRegex).join('|')})(?![\\p{L}\\p{N}_])`, 'giu') : null,
      lookup: map,
    }
  }, [entries])

  if (!enabled || !text || !pattern) return text
  const parts = []
  const seen = new Set()
  let last = 0
  for (const match of text.matchAll(pattern)) {
    const entry = lookup.get(match[0].toLowerCase())
    if (!entry || seen.has(entry.id)) continue
    seen.add(entry.id)
    parts.push(text.slice(last, match.index))
    parts.push(<Term key={match.index} word={match[0]} entry={entry} />)
    last = match.index + match[0].length
  }
  parts.push(text.slice(last))
  return parts
}
