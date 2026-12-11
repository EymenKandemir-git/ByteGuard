// The top of every page (the son.html design):
//   - a slim bar: the Byte logo, the learner's profile (their Byte, name, rank
//     and XP; it opens Profile & Certificates) and a button that hides or
//     shows the menu (the choice is remembered),
//   - under it, the menu itself: one rounded "pill" link per page, wrapping
//     onto more lines when the screen is narrow.
// On phones the menu starts hidden and closes again after picking a page, so
// it never covers the lesson content. Quick stats sit in the bar on screens
// where the left panel is not beside the page.
import { ChevronUp, Flame, Gem, Shield } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { Part } from '../../admin/Part.jsx'
import { isPageOn, useAdmin } from '../../admin/store.js'
import { useAuth } from '../../auth/AuthProvider.jsx'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import { getRank, useProgress } from '../../progress.jsx'
import Mascot from '../Mascot.jsx'
import { NAV_ITEMS as ALL_NAV_ITEMS, sectionFor } from './navItems.js'

const MENU_KEY = 'menuHidden'
const isPhone = () => window.matchMedia('(max-width: 639px)').matches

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

export default function Header() {
  const { t, language, formatNumber } = useI18n()
  const { streak, gems, shields, dueReviews, xp, name } = useProgress()
  const auth = useAuth()
  const profileName = auth?.user?.displayName || name || t('rail.you')
  const rank = getRank(xp).current
  // The header's height (it grows when the menu is shown), for the left
  // column's cards that stay in view below it (SideExtras.jsx).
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
  // Pages the admin switched off are left out of the menu.
  const items = ALL_NAV_ITEMS.filter((item) => isPageOn(item.id, adminConfig))
  const [hidden, setHidden] = useState(() => {
    const saved = localStorage.getItem(MENU_KEY)
    return saved === null ? isPhone() : saved === '1'
  })

  function toggle() {
    localStorage.setItem(MENU_KEY, hidden ? '0' : '1')
    setHidden(!hidden)
  }

  const compactGems =
    gems >= 1000 ? new Intl.NumberFormat(language, { notation: 'compact', maximumFractionDigits: 1 }).format(gems) : formatNumber(gems)

  return (
    <header ref={headerRef} className="sticky top-0 z-40 border-b-[1.5px] border-line bg-surface">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          {/* The learner's profile: their Byte, name, rank and XP */}
          <Link
            to="/profile"
            className="flex min-w-0 items-center gap-2 rounded-full border-[1.5px] border-brand-border bg-brand-soft py-1 pl-1 pr-3 text-brand-ink transition hover:border-brand"
            aria-label={`${t('nav.profile')}: ${profileName}, ${t(`ranks.${rank.id}`)}, ${formatNumber(xp)} XP`}
          >
            <Mascot className="h-7 w-7 shrink-0" />
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-[12.5px] font-bold">{profileName}</span>
              <span className="block truncate text-[11px] font-semibold text-muted">
                {t(`ranks.${rank.id}`)} · <span className="font-mono">{formatNumber(xp)} XP</span>
              </span>
            </span>
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <Part id="layout.headerStats">
            <div className="flex items-center gap-1 min-[980px]:hidden">
              <MiniStat icon={Flame} value={streak} label={t('stats.streak')} className="border-streak-bd bg-streak-bg text-streak-tx" />
              <MiniStat icon={Gem} value={compactGems} label={`${formatNumber(gems)} ${t('stats.gems')}`} className="border-gems-bd bg-gems-bg text-gems-tx" />
              <MiniStat icon={Shield} value={shields} label={t('stats.shields')} className="hidden border-shield-bd bg-shield-bg text-shield-tx min-[400px]:inline-flex" />
            </div>
          </Part>
          <button
            type="button"
            onClick={toggle}
            aria-expanded={!hidden}
            aria-controls="main-menu"
            className="inline-flex h-[34px] items-center gap-1.5 rounded-[10px] border-[1.5px] border-line-strong bg-card px-2.5 text-[12.5px] font-bold text-ink transition hover:border-muted hover:bg-hover sm:px-3"
          >
            <span className="sr-only sm:not-sr-only">{t(hidden ? 'header.showMenu' : 'header.hideMenu')}</span>
            <ChevronUp className={`h-3.5 w-3.5 transition-transform ${hidden ? 'rotate-180' : ''}`} aria-hidden="true" />
          </button>
        </div>
      </div>

      <nav id="main-menu" aria-label={t('a11y.mainMenu')} hidden={hidden} className="mx-auto max-w-[1600px] px-4 pb-3.5 pt-1 sm:px-6">
        <ul className="flex flex-wrap items-center gap-1.5">
          {items.map(({ id, path, icon: Icon }) => (
            <li key={id}>
              <NavLink
                to={path}
                onClick={() => isPhone() && (setHidden(true), localStorage.removeItem(MENU_KEY))}
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 whitespace-nowrap rounded-[14px] border-[1.5px] px-3 py-2 text-[13.5px] leading-tight transition sm:gap-2.5 sm:px-[15px] sm:py-[9px] ${
                    isActive || sectionFor(location.pathname) === id
                      ? 'border-brand-border bg-brand-soft font-bold text-brand-ink'
                      : 'border-transparent font-semibold text-nav hover:bg-hover hover:text-ink'
                  }`
                }
              >
                <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                {t(`nav.${id}`)}
                {id === 'practice' && dueReviews > 0 && (
                  <span className="rounded-md bg-xp px-1.5 py-0.5 font-mono text-[10.5px] font-bold text-midnight" aria-label={t('stats.dueReviews', { n: dueReviews })}>
                    {dueReviews}
                  </span>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
