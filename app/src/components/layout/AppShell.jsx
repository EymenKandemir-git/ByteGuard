// The frame around every page (the son.html design):
//   top:    TopBar (the learner's profile card, language, notifications, theme, log-out),
//           then Header (profile, hide/show menu, the menu of pill links)
//   middle: the left panel (stats, quests, league) + the page itself
// Under 980px wide everything is one column and the page comes first.
// <Outlet /> is where React Router puts the current page.
import { Navigate, Outlet } from 'react-router'
import { Part } from '../../admin/Part.jsx'
import { isPartOn, useAdmin } from '../../admin/store.js'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import { useProgress } from '../../progress.jsx'
import { useTheme } from '../../theme.js'
import Header from './Header.jsx'
import CommandPalette from '../CommandPalette.jsx'
import SectionNumberer from '../SectionLabels.jsx'
import MobileBottomNav from './MobileBottomNav.jsx'
import MobileTopBar from './MobileTopBar.jsx'
import SidePanel from './SidePanel.jsx'
import TopBar from './TopBar.jsx'

export default function AppShell() {
  const { t } = useI18n()
  const { theme, toggleTheme } = useTheme()
  const { onboarded } = useProgress()
  const admin = useAdmin()
  const showRail = isPartOn('layout.rail', admin)

  // First visit: show the welcome questions before anything else.
  if (!onboarded) return <Navigate to="/welcome" replace />

  return (
    <div className="flex min-h-screen flex-col">
      {/* Keyboard users can jump straight to the content (appears when focused with Tab) */}
      <a
        href="#main"
        onClick={(event) => {
          event.preventDefault()
          const el = document.getElementById('main')
          el?.focus()
          el?.scrollIntoView()
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-xl focus:bg-brand focus:px-4 focus:py-2 focus:font-bold focus:text-on-brand"
      >
        {t('a11y.skipToContent')}
      </a>

      {/* Phone-only compact sticky status bar (< 640px) */}
      <div className="print:hidden sm:hidden">
        <MobileTopBar theme={theme} onToggleTheme={toggleTheme} />
      </div>

      {/* Tablet & desktop top bar + navigation header (>= 640px) */}
      <div className="hidden print:hidden sm:block">
        <TopBar theme={theme} onToggleTheme={toggleTheme} />
      </div>
      <CommandPalette />
      <SectionNumberer />

      <div className="hidden print:hidden sm:contents">
        <Header />
      </div>

      <div className={`mx-auto grid w-full max-w-[1600px] flex-1 items-start gap-5 px-4 pb-24 pt-3 sm:px-6 sm:pb-6 sm:pt-5 ${showRail ? 'min-[980px]:grid-cols-[276px_minmax(0,1fr)]' : ''}`}>
        <main id="main" tabIndex={-1} className={`min-w-0 outline-none ${showRail ? 'min-[980px]:col-start-2 min-[980px]:row-start-1' : ''}`}>
          <Outlet />
        </main>
        {showRail && (
          <div className="print:hidden min-[980px]:col-start-1 min-[980px]:row-start-1 min-[980px]:self-stretch min-[980px]:pb-5">
            <Part id="layout.rail">
              <SidePanel />
            </Part>
          </div>
        )}
      </div>

      {/* Phone-only fixed bottom tab navigation (< 640px) */}
      <div className="print:hidden sm:hidden">
        <MobileBottomNav />
      </div>

    </div>
  )
}
