// Bottom tab bar for phones (hidden from tablet size up).
// It shows 4 main items + a "More" button that opens the rest.
import { Ellipsis } from 'lucide-react'
import { useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import { isPageOn, useAdmin } from '../../admin/store.js'
import { NAV_ITEMS as ALL_NAV_ITEMS } from './navItems.js'

const tabClass = (active) =>
  `flex min-w-16 flex-col items-center justify-center rounded-xl border px-2 py-1.5 text-[11px] font-bold ${
    active
      ? 'border-brand/40 bg-brand/15 text-brand-dark dark:text-brand'
      : 'border-transparent text-slate-600 dark:text-slate-400'
  }`

export default function BottomNav() {
  // Pages the admin switched off are left out of the menu.
  const adminConfig = useAdmin()
  const NAV_ITEMS = ALL_NAV_ITEMS.filter((item) => isPageOn(item.id, adminConfig))
  const { t } = useI18n()
  const location = useLocation()
  const [moreOpen, setMoreOpen] = useState(false)

  const mainItems = NAV_ITEMS.filter((item) => item.inBottomBar)
  const moreItems = NAV_ITEMS.filter((item) => !item.inBottomBar)
  const moreIsActive = moreItems.some((item) => location.pathname.startsWith(item.path))

  return (
    <nav aria-label={t('a11y.mainMenu')} className="md:hidden">
      {/* The pop-up list above the bar */}
      {moreOpen && (
        <div
          id="more-menu"
          className="fixed inset-x-3 bottom-20 z-40 grid max-h-[70vh] grid-cols-2 gap-1 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl dark:border-slate-700 dark:bg-card-dark"
        >
          {moreItems.map(({ id, path, icon: Icon }) => (
            <NavLink
              key={id}
              to={path}
              onClick={() => setMoreOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-3 font-display text-sm font-extrabold ${
                  isActive ? 'bg-brand/15 text-brand-dark dark:text-brand' : 'text-slate-700 dark:text-slate-200'
                }`
              }
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              {t(`nav.${id}`)}
            </NavLink>
          ))}
        </div>
      )}

      <div className="fixed inset-x-0 bottom-0 z-40 flex h-[4.25rem] items-center justify-around border-t-2 border-slate-200 bg-white px-1 pb-[env(safe-area-inset-bottom)] dark:border-slate-800 dark:bg-card-dark">
        {mainItems.map(({ id, path, icon: Icon }) => (
          <NavLink key={id} to={path} onClick={() => setMoreOpen(false)} className={({ isActive }) => tabClass(isActive)}>
            <Icon className="mb-0.5 h-6 w-6" aria-hidden="true" />
            <span>{t(`navShort.${id}`)}</span>
          </NavLink>
        ))}
        <button
          type="button"
          onClick={() => setMoreOpen((open) => !open)}
          className={tabClass(moreIsActive || moreOpen)}
          aria-expanded={moreOpen}
          aria-controls="more-menu"
        >
          <Ellipsis className="mb-0.5 h-6 w-6" aria-hidden="true" />
          <span>{t('navShort.more')}</span>
        </button>
      </div>
    </nav>
  )
}
