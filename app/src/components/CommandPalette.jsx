// Global Ctrl+K / Cmd+K Command Palette.
// Instant search across pages, units/lessons, hands-on labs, Threat briefings,
// glossary terms, and Linux commands in all 6 languages.
import { BookOpen, Compass, FlaskConical, Radar, Search, Terminal, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { isPageOn, isUnitOn, useAdmin } from '../admin/store.js'
import { COMMANDS, pickCmdDesc } from '../data/commands.js'
import { EXTRA_LABS } from '../data/extras.js'
import { useGlossary } from '../data/localized.js'
import { THREATS, TRACKS, allSteps } from '../data/units.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { NAV_ITEMS } from './layout/navItems.js'

const GROUP_ICONS = {
  pages: Compass,
  labs: FlaskConical,
  units: BookOpen,
  threats: Radar,
  glossary: BookOpen,
  commands: Terminal,
}

export default function CommandPalette() {
  const { t, language } = useI18n()
  const navigate = useNavigate()
  const admin = useAdmin()
  const glossary = useGlossary()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef(null)

  useEffect(() => {
    function onKey(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setOpen((prev) => !prev)
      } else if (event.key === 'Escape') {
        setOpen(false)
      }
    }
    const onOpen = () => setOpen(true)
    window.addEventListener('keydown', onKey)
    window.addEventListener('open-command-palette', onOpen)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('open-command-palette', onOpen)
    }
  }, [])

  useEffect(() => {
    if (open) {
      setQuery('')
      setActive(0)
      setTimeout(() => inputRef.current?.focus(), 0)
    }
  }, [open])

  const allItems = useMemo(() => {
    const items = []

    // 1. Navigation pages
    for (const nav of NAV_ITEMS) {
      if (nav.id !== 'learn' && nav.id !== 'settings' && !isPageOn(nav.id, admin)) continue
      items.push({ id: `page:${nav.id}`, group: 'pages', title: t(`nav.${nav.id}`), sub: nav.to, to: nav.to })
    }

    // 2. Labs (Sandbox + Extra + Path)
    if (isPageOn('labs', admin)) {
      items.push({ id: 'lab:sandbox', group: 'labs', title: t('sandbox.title'), sub: '/labs/sandbox', to: '/labs/sandbox' })
      for (const extra of EXTRA_LABS) {
        items.push({ id: `lab:extra:${extra.id}`, group: 'labs', title: t(`extraLabs.${extra.id}.title`), sub: t(`extraLabs.${extra.id}.text`), to: `/labs/extra/${extra.id}` })
      }
      for (const { unit, step } of allSteps('lab')) {
        if (!isUnitOn(unit.id, admin)) continue
        items.push({
          id: `lab:${unit.id}/${step.id}`,
          group: 'labs',
          title: t(`learn.units.${unit.id}.lessons.${step.id}`),
          sub: t(`learn.units.${unit.id}.title`),
          to: `/lesson/${unit.id}/${step.id}`,
        })
      }
    }

    // 3. Units
    for (const track of TRACKS) {
      for (const unit of track.units) {
        if (!isUnitOn(unit.id, admin)) continue
        items.push({
          id: `unit:${unit.id}`,
          group: 'units',
          title: t(`learn.units.${unit.id}.title`),
          sub: t(`learn.units.${unit.id}.description`),
          to: `/guidebook/${unit.id}`,
        })
      }
    }

    // 4. Threat briefings
    if (isPageOn('threat', admin)) {
      for (const threat of THREATS) {
        items.push({
          id: `threat:${threat.id}`,
          group: 'threats',
          title: `${threat.id.toUpperCase()} — ${t(`threat.vectors.${threat.vector}`)}`,
          sub: `${threat.week} · ${threat.skill}`,
          to: threat.id === THREATS[0].id ? '/threat' : `/threat/${threat.id}`,
        })
      }
    }

    // 5. Glossary terms
    if (isPageOn('glossary', admin)) {
      for (const entry of glossary) {
        items.push({
          id: `glossary:${entry.id}`,
          group: 'glossary',
          title: entry.term,
          sub: entry.text,
          to: `/glossary`,
        })
      }
    }

    // 6. Linux & Security commands
    for (const c of COMMANDS) {
      items.push({
        id: `cmd:${c.cmd}`,
        group: 'commands',
        title: c.cmd,
        sub: `${c.example} — ${pickCmdDesc(c, language)}`,
        to: '/labs/sandbox',
      })
    }

    return items
  }, [admin, glossary, language, t])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return allItems.slice(0, 12)
    return allItems
      .filter((item) => item.title.toLowerCase().includes(q) || item.sub.toLowerCase().includes(q))
      .slice(0, 18)
  }, [allItems, query])

  function choose(item) {
    if (!item) return
    setOpen(false)
    navigate(item.to)
  }

  function onInputKey(event) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActive((i) => (results.length ? (i + 1) % results.length : 0))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActive((i) => (results.length ? (i - 1 + results.length) % results.length : 0))
    } else if (event.key === 'Enter' && results[active]) {
      event.preventDefault()
      choose(results[active])
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-16 sm:pt-24 print:hidden" onClick={() => setOpen(false)}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t('palette.button')}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl overflow-hidden rounded-2xl border-[1.5px] border-line-strong bg-card shadow-2xl"
      >
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <Search className="h-5 w-5 shrink-0 text-brand-ink" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActive(0)
            }}
            onKeyDown={onInputKey}
            placeholder={t('palette.placeholder')}
            className="w-full bg-transparent text-sm font-medium text-ink outline-none placeholder:text-muted"
          />
          <button type="button" onClick={() => setOpen(false)} className="rounded-lg p-1 text-muted hover:bg-soft hover:text-ink" aria-label={t('lesson.close')}>
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-2">
          {results.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted">{t('palette.empty')}</p>
          ) : (
            <ul role="listbox">
              {results.map((item, idx) => {
                const Icon = GROUP_ICONS[item.group] ?? Compass
                const selected = idx === active
                return (
                  <li key={item.id} role="option" aria-selected={selected}>
                    <button
                      type="button"
                      onMouseEnter={() => setActive(idx)}
                      onClick={() => choose(item)}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                        selected ? 'bg-brand-soft text-brand-ink' : 'text-ink hover:bg-soft'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0 opacity-80" aria-hidden="true" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold">{item.title}</span>
                        <span className="block truncate text-xs text-muted">{item.sub}</span>
                      </span>
                      <span className="shrink-0 rounded-md bg-soft px-2 py-0.5 font-mono text-[10px] font-bold text-muted">
                        {t(`palette.groups.${item.group}`)}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-line bg-page px-4 py-2 text-[11px] font-mono text-muted">
          <span>{t('palette.hint')}</span>
          <span>Ctrl + K</span>
        </div>
      </div>
    </div>
  )
}
