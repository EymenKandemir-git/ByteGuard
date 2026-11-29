// Left menu for tablets and computers (hidden on phones; they get BottomNav).
// Tablet: icons only. Wide screen (xl, 1280px+): icons with labels.
import { Part } from '../../admin/Part.jsx'
import { NavLink } from 'react-router'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import { useProgress } from '../../progress.jsx'
import Mascot from '../Mascot.jsx'
import { isPageOn, useAdmin } from '../../admin/store.js'
import { NAV_ITEMS as ALL_NAV_ITEMS } from './navItems.js'

export default function Sidebar() {
  // Pages the admin switched off are left out of the menu.
  const adminConfig = useAdmin()
  const NAV_ITEMS = ALL_NAV_ITEMS.filter((item) => isPageOn(item.id, adminConfig))
  const { t } = useI18n()
  const { dueReviews } = useProgress()

  return (
    <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-20 shrink-0 flex-col gap-1.5 border-r border-slate-200 px-3 py-6 md:flex xl:w-64 dark:border-slate-800">
      <nav aria-label={t('a11y.mainMenu')} className="flex flex-col gap-1.5">
        {NAV_ITEMS.map(({ id, path, icon: Icon }) => (
          <NavLink
            key={id}
            to={path}
            title={t(`nav.${id}`)}
            // NavLink tells us if this item is the current page (isActive)
            className={({ isActive }) =>
              `flex items-center justify-center gap-3.5 rounded-2xl border px-3.5 py-3 font-display text-sm font-extrabold tracking-wide transition xl:justify-start ${
                isActive
                  ? 'border-brand/40 bg-brand/15 text-brand-dark dark:text-brand'
                  : 'border-transparent text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
              }`
            }
          >
            <Icon className="h-6 w-6 shrink-0" aria-hidden="true" />
            <span className="hidden flex-1 xl:inline">{t(`nav.${id}`)}</span>
            {/* Orange badge with the number of reviews waiting (only when there are some) */}
            {id === 'practice' && dueReviews > 0 && (
              <span
                className="hidden rounded-full bg-xp px-2 py-0.5 text-xs font-bold text-midnight xl:inline"
                aria-label={t('stats.dueReviews', { n: dueReviews })}
              >
                {dueReviews}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Byte's tip card at the bottom (wide screens only) */}
      <Part id="layout.sidebarTip">
      <div className="mt-auto hidden rounded-2xl border border-slate-200 bg-slate-100 p-4 xl:block dark:border-slate-700 dark:bg-card-dark">
        <div className="flex items-start gap-3">
          <Mascot className="h-12 w-12 shrink-0" />
          <div>
            <p className="font-display text-xs font-extrabold uppercase tracking-wider text-brand-dark dark:text-brand">
              {t('rail.tipTitle')}
            </p>
            <p className="mt-1 text-xs leading-snug text-slate-600 dark:text-slate-300">"{t('rail.tip')}"</p>
          </div>
        </div>
      </div>
      </Part>
    </aside>
  )
}
