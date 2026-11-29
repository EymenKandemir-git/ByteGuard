// Shows text with glossary words underlined. Tapping a word opens a small
// box with its meaning. Each word is only marked the first time it appears.
import { useEffect, useRef, useState } from 'react'
import { GLOSSARY_PATTERN, findTerm } from '../data/glossary.js'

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
          className="absolute left-1/2 top-full z-30 mt-2 block w-64 -translate-x-1/2 animate-pop rounded-xl border border-slate-200 bg-white p-3 text-left text-sm font-normal normal-case leading-snug tracking-normal text-slate-700 shadow-xl dark:border-slate-700 dark:bg-card-dark dark:text-slate-200"
        >
          <span className="block font-display font-black text-brand-dark dark:text-brand">{entry.term}</span>
          {entry.text}
        </span>
      )}
    </span>
  )
}

export default function GlossaryText({ text, enabled = true }) {
  if (!enabled || !text) return text
  const parts = []
  const seen = new Set()
  let last = 0
  for (const match of text.matchAll(GLOSSARY_PATTERN)) {
    const entry = findTerm(match[0])
    if (!entry || seen.has(entry.id)) continue
    seen.add(entry.id)
    parts.push(text.slice(last, match.index))
    parts.push(<Term key={match.index} word={match[0]} entry={entry} />)
    last = match.index + match[0].length
  }
  parts.push(text.slice(last))
  return parts
}
