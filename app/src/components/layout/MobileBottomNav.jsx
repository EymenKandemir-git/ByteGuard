// Fixed bottom tab bar for phones (< 640px):
// Learn | Practice | Labs | Puzzles | More (opens slide-up sheet with remaining pages & quick actions).
import { Compass, Download, Dumbbell, Ellipsis, LogOut, Puzzle, Search, Terminal, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import { isPageOn, useAdmin } from '../../admin/store.js'
import { useAuth } from '../../auth/AuthProvider.jsx'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import { useInstallPrompt } from '../../install.js'
import { useProgress } from '../../progress.jsx'
import { NAV_ITEMS, sectionFor } from './navItems.js'

const BOTTOM_TABS = [
  { id: 'learn', path: '/learn', icon: Compass },
  { id: 'practice', path: '/practice', icon: Dumbbell },
  { id: 'labs', path: '/labs', icon: Terminal },
  { id: 'puzzles', path: '/puzzles', icon: Puzzle },
]

export default function MobileBottomNav() {
  const { t } = useI18n()
  const { dueReviews } = useProgress()
  const adminConfig = useAdmin()
  const auth = useAuth()
  const { canInstall, install } = useInstallPrompt()
  const location = useLocation()
  const section = sectionFor(location.pathname)

  const [moreOpenPath, setMoreOpenPath] = useState(null)
  const moreOpen = moreOpenPath === location.pathname
  const setMoreOpen = (open) => setMoreOpenPath(open ? location.pathname : null)

  useEffect(() => {
    if (!moreOpen) return undefined
    const onKey = (e) => e.key === 'Escape' && setMoreOpenPath(null)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [moreOpen])

  const visibleTabs = BOTTOM_TABS.filter((tab) => isPageOn(tab.id, adminConfig))
  const tabIds = new Set(visibleTabs.map((tab) => tab.id))
  const moreItems = NAV_ITEMS.filter((item) => isPageOn(item.id, adminConfig) && !tabIds.has(item.id))
  const moreActive = moreOpen || moreItems.some((item) => item.id === section)

  return (
    <>
      {/* Slide-up "More" drawer */}
      {moreOpen && (
        <div className="fixed inset-0 z-50 sm:hidden" role="dialog" aria-modal="true" aria-label={t('navShort.more')}>
          <button
            type="button"
            aria-label={t('lesson.close')}
            onClick={() => setMoreOpen(false)}
            className="absolute inset-0 bg-slate-950/50 backdrop-blur-[2px]"
          />
          <div className="absolute inset-x-0 bottom-0 max-h-[82dvh] overflow-y-auto rounded-t-3xl border-t border-line bg-card px-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-3 shadow-2xl">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line-strong" aria-hidden="true" />
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-base font-extrabold">{t('navShort.more')}</h2>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label={t('lesson.close')}
                className="grid h-8 w-8 place-items-center rounded-full bg-surface text-muted"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <ul className="grid grid-cols-2 gap-2">
              {moreItems.map(({ id, path, icon: Icon }) => {
                const active = section === id
                return (
                  <li key={id}>
                    <NavLink
                      to={path}
                      onClick={() => setMoreOpen(false)}
                      className={`flex items-center gap-2.5 rounded-2xl border px-3 py-2.5 text-sm transition ${
                        active ? 'border-brand-border bg-brand-soft font-extrabold text-brand-ink' : 'border-line bg-surface font-semibold text-ink'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{t(`nav.${id}`)}</span>
                    </NavLink>
                  </li>
                )
              })}
            </ul>

            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false)
                  window.dispatchEvent(new Event('open-command-palette'))
                }}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-bold text-ink"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                {t('palette.button')}
              </button>
              {canInstall && (
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false)
                    install()
                  }}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-brand-border bg-brand-soft px-3 py-2 text-xs font-bold text-brand-ink"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  {t('header.install')}
                </button>
              )}
              {auth?.user && (
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false)
                    auth.logout()
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-alert/30 bg-alert/10 px-3 py-2 text-xs font-bold text-alert"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  {t('auth.logout')}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Fixed Bottom Navigation Bar */}
      <nav
        aria-label={t('a11y.mainMenu')}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-card/95 px-2 pb-[calc(0.45rem+env(safe-area-inset-bottom))] pt-1.5 backdrop-blur-md sm:hidden"
      >
        <ul className="mx-auto grid max-w-[480px] grid-cols-5 items-center gap-1">
          {visibleTabs.map(({ id, path, icon: Icon }) => {
            const active = section === id && !moreOpen
            const label = id === 'labs' ? t('nav.labs') : t(`navShort.${id}`)
            return (
              <li key={id}>
                <NavLink
                  to={path}
                  aria-current={active ? 'page' : undefined}
                  className={`relative flex flex-col items-center justify-center gap-0.5 rounded-2xl border px-1 py-1.5 text-[11px] leading-tight transition active:scale-95 ${
                    active
                      ? 'border-brand-border bg-brand-soft font-extrabold text-brand-ink'
                      : 'border-transparent font-semibold text-nav hover:text-ink'
                  }`}
                >
                  <span className="relative">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                    {id === 'practice' && dueReviews > 0 && (
                      <span className="absolute -right-2 -top-1 rounded-full bg-xp px-1 font-mono text-[9px] font-extrabold text-midnight">
                        {dueReviews > 9 ? '9+' : dueReviews}
                      </span>
                    )}
                  </span>
                  <span className="max-w-full truncate">{label}</span>
                </NavLink>
              </li>
            )
          })}
          <li>
            <button
              type="button"
              onClick={() => setMoreOpen(!moreOpen)}
              aria-expanded={moreOpen}
              className={`flex w-full flex-col items-center justify-center gap-0.5 rounded-2xl border px-1 py-1.5 text-[11px] leading-tight transition active:scale-95 ${
                moreActive
                  ? 'border-brand-border bg-brand-soft font-extrabold text-brand-ink'
                  : 'border-transparent font-semibold text-nav hover:text-ink'
              }`}
            >
              <Ellipsis className="h-5 w-5" aria-hidden="true" />
              <span className="max-w-full truncate">{t('navShort.more')}</span>
            </button>
          </li>
        </ul>
      </nav>
    </>
  )
}
