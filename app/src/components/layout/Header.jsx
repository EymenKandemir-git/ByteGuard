// The menu at the top of every page, in one short row (the learner's profile
// card is in the bar above it, TopBar.jsx):
//   - the nine most-used pages are always in view, as rounded "pill" links,
//   - every other page sits in a "More" list that opens under its button.
// How much shows depends on the screen width:
//   - phones: a single "Menu" button that lists every page,
//   - tablets: the nine pills and "More" show only their icons (the name is in
//     a tooltip),
//   - laptops: short names ("Duels"), wide screens: full names ("Ghost Duels").
// Quick stats sit at the right on screens where the left panel is not beside
// the page.
import { ChevronDown, Ellipsis, Flame, Gem, Menu, Shield } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import { Part } from '../../admin/Part.jsx'
import { isPageOn, useAdmin } from '../../admin/store.js'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import { useProgress } from '../../progress.jsx'
import { NAV_ITEMS as ALL_NAV_ITEMS, sectionFor } from './navItems.js'

// The pages that always show in the row, in this order.
const PRIMARY = ['learn', 'practice', 'labs', 'crisis', 'duels', 'leagues', 'glossary', 'shop', 'settings']

// From which screen width the row has room for the short names ("Duels") and
// for the full names ("Ghost Duels"), measured per language: below the first
// width the pills show only icons. (Whole class names are written out so
// Tailwind finds them.)
const NAME_WIDTHS = {
  en: { short: 'lg:not-sr-only min-[1340px]:hidden', full: 'min-[1340px]:inline' },
  de: { short: 'min-[1100px]:not-sr-only min-[1420px]:hidden', full: 'min-[1420px]:inline' },
  tr: { short: 'lg:not-sr-only min-[1500px]:hidden', full: 'min-[1500px]:inline' },
  es: { short: 'min-[1100px]:not-sr-only min-[1500px]:hidden', full: 'min-[1500px]:inline' },
  fr: { short: 'min-[1140px]:not-sr-only min-[1540px]:hidden', full: 'min-[1540px]:inline' },
  ru: { short: 'min-[1140px]:not-sr-only min-[1600px]:hidden', full: 'min-[1600px]:inline' },
}
const nameWidths = (language) => NAME_WIDTHS[language] ?? NAME_WIDTHS.ru

// A small number with an icon (phones and tablets only).
function MiniStat({ icon: Icon, value, label, className }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-lg border px-1.5 py-1 font-mono text-[11px] font-bold ${className}`} title={label}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {value}
      <span className="sr-only">{label}</span>
    </span>
  )
}

// The yellow number of reviews waiting, shown next to Practice Hub.
function DueBadge({ id }) {
  const { t } = useI18n()
  const { dueReviews } = useProgress()
  if (id !== 'practice' || dueReviews <= 0) return null
  return (
    <span className="rounded-md bg-xp px-1.5 py-0.5 font-mono text-[10.5px] font-bold text-midnight" aria-label={t('stats.dueReviews', { n: dueReviews })}>
      {dueReviews}
    </span>
  )
}

// The look of a link or button in the row (teal when it is the current page).
const pill = (active) =>
  `inline-flex h-[38px] items-center gap-2 whitespace-nowrap rounded-[12px] border-[1.5px] px-2.5 text-[13.5px] leading-tight transition lg:px-3 ${
    active ? 'border-brand-border bg-brand-soft font-bold text-brand-ink' : 'border-transparent font-semibold text-nav hover:bg-hover hover:text-ink'
  }`

// A button that opens a list of page links under it ("More", or "Menu" on
// phones; "More" opens towards the left so it stays on screen). It closes when a page is picked, on a click outside, or with Esc.
function Dropdown({ items, label, icon: Icon, active, className = '', alignEnd = false }) {
  const { t } = useI18n()
  const location = useLocation()
  // The page the list was opened on: going to another page (a link, or the
  // browser's back button) closes it.
  const [openOn, setOpenOn] = useState(null)
  const open = openOn === location.pathname
  const setOpen = (value) => setOpenOn(value ? location.pathname : null)
  const boxRef = useRef(null)
  const buttonRef = useRef(null)
  const section = sectionFor(location.pathname)

  useEffect(() => {
    if (!open) return
    const close = () => setOpenOn(null)
    const onPointer = (event) => boxRef.current && !boxRef.current.contains(event.target) && close()
    const onKey = (event) => {
      if (event.key !== 'Escape') return
      close()
      buttonRef.current?.focus()
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (items.length === 0) return null
  return (
    <div ref={boxRef} className={`relative ${className}`}>
      <button ref={buttonRef} type="button" onClick={() => setOpen(!open)} aria-expanded={open} className={pill(active || open)}>
        {Icon && <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />}
        {label}
        <ChevronDown className={`h-3.5 w-3.5 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && (
        <ul className={`absolute ${alignEnd ? 'right-0' : 'left-0'} top-full z-50 mt-1.5 grid max-h-[calc(100dvh-8rem)] gap-0.5 overflow-y-auto rounded-2xl border-[1.5px] border-line-strong bg-card p-1.5 shadow-xl ${alignEnd ? 'w-64 lg:w-[30rem] lg:grid-cols-2' : 'w-[calc(100vw-2rem)]'}`}>
          {items.map(({ id, path, icon: ItemIcon }) => (
            <li key={id}>
              <NavLink
                to={path}
                onClick={() => setOpen(false)}
                aria-current={section === id ? 'page' : undefined}
                className={`flex items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-[13.5px] transition ${
                  section === id ? 'bg-brand-soft font-bold text-brand-ink' : 'font-semibold text-nav hover:bg-hover hover:text-ink'
                }`}
              >
                <ItemIcon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate">{t(`nav.${id}`)}</span>
                <DueBadge id={id} />
              </NavLink>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function Header() {
  const { t, language, formatNumber } = useI18n()
  const { streak, gems, shields } = useProgress()
  // The header's height, for the left column's cards that stay in view
  // below it (SideExtras.jsx).
  const headerRef = useRef(null)
  useEffect(() => {
    const element = headerRef.current
    if (!element || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => document.documentElement.style.setProperty('--header-h', `${element.offsetHeight}px`))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  const adminConfig = useAdmin()
  const location = useLocation()
  const section = sectionFor(location.pathname)
  // Pages the admin switched off are left out of the menu.
  const items = ALL_NAV_ITEMS.filter((item) => isPageOn(item.id, adminConfig))
  const primary = PRIMARY.map((id) => items.find((item) => item.id === id)).filter(Boolean)
  const more = items.filter((item) => !PRIMARY.includes(item.id))
  const names = nameWidths(language)

  const compactGems =
    gems >= 1000 ? new Intl.NumberFormat(language, { notation: 'compact', maximumFractionDigits: 1 }).format(gems) : formatNumber(gems)

  return (
    <header ref={headerRef} className="sticky top-0 z-40 border-b-[1.5px] border-line bg-surface">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 px-4 py-2 sm:px-6">
        <nav aria-label={t('a11y.mainMenu')} className="flex min-w-0 items-center">
          {/* Phones: one button with every page. */}
          <Dropdown items={items} label={t('header.menu')} icon={Menu} active className="sm:hidden" />
          {/* Tablets and up: the nine main pages, then "More". */}
          <ul className="hidden items-center gap-1 sm:flex">
            {primary.map(({ id, path, icon: Icon }) => (
              <li key={id}>
                <NavLink to={path} title={t(`nav.${id}`)} aria-current={section === id ? 'page' : undefined} className={pill(section === id)}>
                  <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                  <span className={`sr-only ${names.short}`}>{t(`navShort.${id}`)}</span>
                  <span className={`hidden ${names.full}`}>{t(`nav.${id}`)}</span>
                  <DueBadge id={id} />
                </NavLink>
              </li>
            ))}
            <li>
              <Dropdown
                items={more}
                label={
                  <>
                    <Ellipsis className="h-[18px] w-[18px] shrink-0 lg:hidden" aria-hidden="true" />
                    <span className="sr-only lg:not-sr-only">{t('navShort.more')}</span>
                  </>
                }
                alignEnd active={more.some((item) => item.id === section)} />
            </li>
          </ul>
        </nav>

        <Part id="layout.headerStats">
          <div className="flex shrink-0 items-center gap-1 min-[980px]:hidden">
            <MiniStat icon={Flame} value={streak} label={t('stats.streak')} className="border-streak-bd bg-streak-bg text-streak-tx" />
            <MiniStat icon={Gem} value={compactGems} label={`${formatNumber(gems)} ${t('stats.gems')}`} className="border-gems-bd bg-gems-bg text-gems-tx" />
            <MiniStat icon={Shield} value={shields} label={t('stats.shields')} className="hidden border-shield-bd bg-shield-bg text-shield-tx min-[400px]:inline-flex" />
          </div>
        </Part>
      </div>
    </header>
  )
}
