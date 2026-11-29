// The frame around every page: header on top, sidebar left, page in the middle,
// right panel on big screens, bottom bar on phones.
// <Outlet /> is where React Router puts the current page.
import { Part } from '../../admin/Part.jsx'
import { Navigate, Outlet } from 'react-router'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import { useProgress } from '../../progress.jsx'
import { useTheme } from '../../theme.js'
import BottomNav from './BottomNav.jsx'
import Header from './Header.jsx'
import RightRail from './RightRail.jsx'
import Sidebar from './Sidebar.jsx'

export default function AppShell() {
  const { t } = useI18n()
  const { theme, toggleTheme } = useTheme()
  const { onboarded } = useProgress()

  // First visit: show the welcome questions before anything else.
  if (!onboarded) return <Navigate to="/welcome" replace />

  return (
    <div className="flex min-h-screen flex-col">
      {/* Keyboard users can jump straight to the content (appears when focused with Tab) */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-xl focus:bg-brand focus:px-4 focus:py-2 focus:font-bold focus:text-white"
      >
        {t('a11y.skipToContent')}
      </a>

      <div className="contents print:hidden">
        <Header theme={theme} onToggleTheme={toggleTheme} />
      </div>

      <div className="mx-auto flex w-full max-w-7xl flex-1">
        <div className="contents print:hidden">
          <Sidebar />
        </div>
        <main id="main" className="min-w-0 flex-1 px-4 pb-24 pt-6 sm:px-6 md:pb-8">
          <Outlet />
        </main>
        <div className="contents print:hidden">
          <Part id="layout.rail">
          <RightRail />
          </Part>
        </div>
      </div>

      <div className="print:hidden">
        <BottomNav />
      </div>
    </div>
  )
}
