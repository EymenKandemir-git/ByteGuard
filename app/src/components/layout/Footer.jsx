// The bar at the bottom of every page (the son.html design): the ByteGuard
// name on the left; language, install, notifications, theme and log-out on
// the right. The notifications list opens upwards from here.
import { Download, LogOut, Moon, Sun } from 'lucide-react'
import { Link } from 'react-router'
import { Part } from '../../admin/Part.jsx'
import { useAuth } from '../../auth/AuthProvider.jsx'
import { APP_NAME } from '../../config.js'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import { useInstallPrompt } from '../../install.js'
import Mascot from '../Mascot.jsx'
import { iconButton } from '../ui.jsx'
import Notifications from './Notifications.jsx'

export default function Footer({ theme, onToggleTheme }) {
  const { t, language, setLanguage, languages } = useI18n()
  const { canInstall, install } = useInstallPrompt()
  const auth = useAuth()

  return (
    <footer className="mt-6 border-t-[1.5px] border-line bg-card">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-3.5 sm:px-6">
        <Link to="/learn" className="inline-flex items-center gap-2.5 rounded-lg text-base font-extrabold tracking-tight">
          <Mascot className="h-9 w-8" />
          {APP_NAME}
          <span className="rounded-[5px] bg-brand-soft px-[7px] py-0.5 font-mono text-[10px] font-bold tracking-[0.04em] text-brand-ink">
            {t('header.academy').toUpperCase()}
          </span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <Part id="layout.language">
            <label className="contents">
              <span className="sr-only">{t('header.language')}</span>
              <select
                value={language}
                onChange={(event) => setLanguage(event.target.value)}
                className="h-9 cursor-pointer rounded-[10px] border-[1.5px] border-line-strong bg-card px-3 text-[12.5px] font-semibold text-ink hover:border-muted"
              >
                {languages.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label}
                  </option>
                ))}
              </select>
            </label>
          </Part>

          <Part id="layout.install">
            {canInstall && (
              <button type="button" onClick={install} className={`${iconButton} w-auto gap-1.5 px-3 text-[12.5px] font-bold`}>
                <Download className="h-4 w-4" aria-hidden="true" />
                {t('header.install')}
              </button>
            )}
          </Part>

          <Part id="layout.notifications">
            <Notifications />
          </Part>

          <Part id="layout.theme">
            <button
              type="button"
              onClick={onToggleTheme}
              className={iconButton}
              aria-label={theme === 'dark' ? t('header.switchToLight') : t('header.switchToDark')}
              title={theme === 'dark' ? t('header.switchToLight') : t('header.switchToDark')}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
            </button>
          </Part>

          {auth?.user && (
            <button
              type="button"
              onClick={auth.logout}
              className={`${iconButton} w-auto gap-1.5 px-3 text-[12.5px] font-bold`}
              title={t('auth.logoutAs', { name: auth.user.displayName })}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="max-w-32 truncate">{auth.user.displayName}</span>
              <span className="sr-only">{t('auth.logout')}</span>
            </button>
          )}
        </div>
      </div>
    </footer>
  )
}
