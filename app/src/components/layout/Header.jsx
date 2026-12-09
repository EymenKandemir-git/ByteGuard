// The bar at the very top: logo, quick stats (phones only), language, theme
// and (when logged in) the log-out button.
import { Part } from '../../admin/Part.jsx'
import { Download, Flame, Gem, Globe, LogOut, Moon, Shield, Sun } from 'lucide-react'
import { Link } from 'react-router'
import { useAuth } from '../../auth/AuthProvider.jsx'
import { APP_NAME } from '../../config.js'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import { useInstallPrompt } from '../../install.js'
import { useProgress } from '../../progress.jsx'
import Mascot from '../Mascot.jsx'
import Notifications from './Notifications.jsx'

// A small rounded "pill" showing an icon and a number.
function StatPill({ icon: Icon, value, label, colorClass }) {
  return (
    <span className={`flex items-center gap-1 rounded-full px-1.5 py-1 min-[400px]:px-2 ${colorClass}`} title={label}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{value}</span>
      <span className="sr-only">{label}</span>
    </span>
  )
}

export default function Header({ theme, onToggleTheme }) {
  const { t, language, setLanguage, languages, formatNumber } = useI18n()
  const { streak, gems, shields } = useProgress()
  const { canInstall, install } = useInstallPrompt()
  const auth = useAuth()

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-midnight/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6">
        {/* Logo: clicking it goes back to the Learn page */}
        <Link to="/learn" className="flex items-center gap-2.5 rounded-2xl">
          <Mascot className="h-10 w-10" />
          <span className="hidden font-display text-xl font-black tracking-tight text-slate-900 min-[420px]:inline sm:inline dark:text-white">
            {APP_NAME}
          </span>
          <span className="hidden rounded-full bg-brand/15 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-brand-dark sm:inline-block dark:text-brand">
            {t('header.academy')}
          </span>
        </Link>

        {/* Quick stats: only on small screens (the right panel shows them on big screens) */}
        <Part id="layout.headerStats">
        <div className="flex items-center gap-1.5 text-xs font-bold lg:hidden">
          <StatPill icon={Flame} value={streak} label={t('stats.streak')} colorClass="bg-xp/15 text-xp-dark dark:text-xp" />
          <StatPill icon={Gem} value={gems >= 1000 ? new Intl.NumberFormat(language, { notation: 'compact', maximumFractionDigits: 1 }).format(gems) : formatNumber(gems)} label={`${formatNumber(gems)} ${t('stats.gems')}`} colorClass="bg-sky-500/15 text-sky-700 dark:text-sky-400" />
          <StatPill icon={Shield} value={shields} label={t('stats.shields')} colorClass="bg-alert/15 text-alert" />
        </div>
        </Part>

        <div className="flex items-center gap-1.5 min-[400px]:gap-2">
          {/* Language picker */}
          <Part id="layout.language">
          <label className="relative flex items-center gap-1.5 rounded-xl bg-slate-100 px-2.5 py-2 text-sm font-semibold text-slate-700 focus-within:ring-2 focus-within:ring-brand dark:bg-slate-800 dark:text-slate-200">
            <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="sr-only">{t('header.language')}</span>
            {/* Phones: just "EN"; bigger screens: the full name */}
            <span className="uppercase sm:hidden" aria-hidden="true">{language}</span>
            <select
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
              className="absolute inset-0 cursor-pointer opacity-0 outline-none sm:static sm:bg-transparent sm:opacity-100"
            >
              {languages.map((lang) => (
                <option key={lang.code} value={lang.code} className="text-slate-900">
                  {lang.label}
                </option>
              ))}
            </select>
          </label>
          </Part>

          {/* Install button: only shown when the browser says the app can be installed
              (not on very narrow phones, where the header has no room; the browser menu can install it there) */}
          <Part id="layout.install">
          {canInstall && (
            <button
              type="button"
              onClick={install}
              className="hidden items-center gap-1.5 rounded-xl bg-brand min-[400px]:flex px-2.5 py-2 text-sm font-bold text-white transition hover:bg-brand-dark"
              title={t('header.install')}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">{t('header.install')}</span>
            </button>
          )}
          </Part>

          {/* Notification centre */}
          <Part id="layout.notifications">
            <Notifications />
          </Part>

          {/* Light / dark toggle */}
          <Part id="layout.theme">
          <button
            type="button"
            onClick={onToggleTheme}
            className="rounded-xl bg-slate-100 p-2.5 text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            aria-label={theme === 'dark' ? t('header.switchToLight') : t('header.switchToDark')}
            title={theme === 'dark' ? t('header.switchToLight') : t('header.switchToDark')}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4 text-xp" /> : <Moon className="h-4 w-4" />}
          </button>
          </Part>

          {/* Logged-in learner: name and a log-out button (only with the server).
              Phones have no room for it: there it is in Settings > Account. */}
          {auth?.user && (
            <button
              type="button"
              onClick={auth.logout}
              className="hidden items-center gap-1.5 rounded-xl bg-slate-100 sm:flex p-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              title={t('auth.logoutAs', { name: auth.user.displayName })}
            >
              <span className="hidden max-w-28 truncate xl:inline">{auth.user.displayName}</span>
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">{t('auth.logoutAs', { name: auth.user.displayName })}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
