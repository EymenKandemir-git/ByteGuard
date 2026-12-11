// The frame around every page (the son.html design):
//   top:    TopBar (the learner's profile card, language, notifications, theme, log-out),
//           then Header (profile, hide/show menu, the menu of pill links)
//   middle: the left panel (stats, quests, league) + the page itself
// Under 980px wide everything is one column and the page comes first.
// <Outlet /> is where React Router puts the current page.
import { Navigate, Outlet } from 'react-router'
import { Part } from '../../admin/Part.jsx'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import { useProgress } from '../../progress.jsx'
import { useTheme } from '../../theme.js'
import Header from './Header.jsx'
import SidePanel from './SidePanel.jsx'
import TopBar from './TopBar.jsx'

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
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-xl focus:bg-brand focus:px-4 focus:py-2 focus:font-bold focus:text-on-brand"
      >
        {t('a11y.skipToContent')}
      </a>

      <div className="print:hidden">
        <TopBar theme={theme} onToggleTheme={toggleTheme} />
      </div>

      <div className="contents print:hidden">
        <Header />
      </div>

      <div className="mx-auto grid w-full max-w-[1600px] flex-1 items-start gap-5 px-4 pb-6 pt-5 sm:px-6 min-[980px]:grid-cols-[276px_minmax(0,1fr)]">
        <main id="main" className="min-w-0 min-[980px]:col-start-2 min-[980px]:row-start-1">
          <Outlet />
        </main>
        <div className="print:hidden min-[980px]:col-start-1 min-[980px]:row-start-1 min-[980px]:self-stretch min-[980px]:pb-5">
          <Part id="layout.rail">
            <SidePanel />
          </Part>
        </div>
      </div>

    </div>
  )
}
