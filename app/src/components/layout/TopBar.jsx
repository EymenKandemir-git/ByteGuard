// The bar at the very top of every page: the learner's profile card on the
// left (their Byte in a framed picture, "Welcome back", their name with the
// rank crown, XP and streak; it opens Profile & Certificates); language,
// install, notifications, theme and log-out on the right. The notifications
// list opens downwards from here. (It used to be the footer.)
import { Crown, Download, LogOut, Moon, Search, Sun } from 'lucide-react'
import { Link } from 'react-router'
import { Part } from '../../admin/Part.jsx'
import { useAuth } from '../../auth/AuthProvider.jsx'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import { useInstallPrompt } from '../../install.js'
import { getRank, useProgress } from '../../progress.jsx'
import Mascot from '../Mascot.jsx'
import { iconButton } from '../ui.jsx'
import Notifications from './Notifications.jsx'

// A text like "{n}-day streak" with the number in bold, in any word order.
function BoldNumber({ text, value }) {
  const [before, after] = text.split('\u0000')
  return (
    <>
      {before}
      <b className="font-mono font-bold text-ink">{value}</b>
      {after}
    </>
  )
}

function ProfileCard() {
  const { t, formatNumber } = useI18n()
  const { xp, streak, name, completed } = useProgress()
  const auth = useAuth()
  const profileName = auth?.user?.displayName || name || t('rail.you')
  const rank = getRank(xp).current
  const rankName = t(`ranks.${rank.id}`)
  // "Welcome back" once there is some progress; a plain "Welcome" at the start.
  const greeting = xp > 0 || completed.length > 0 ? t('topbar.welcomeBack') : t('topbar.welcome')

  return (
    <Link
      to="/profile"
      className="group flex min-w-0 items-center gap-2.5 rounded-xl pr-2"
      aria-label={`${t('nav.profile')}: ${profileName}, ${rankName}, ${formatNumber(xp)} XP`}
    >
      {/* Their Byte in a small framed "picture", as tall as the buttons on the right */}
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] border-2 border-brand-border bg-linear-to-br from-brand-soft via-surface to-brand-soft transition group-hover:border-brand">
        <Mascot className="h-7 w-7" />
      </span>
      <span className="min-w-0 leading-tight" aria-hidden="true">
        <span className="flex min-w-0 items-baseline gap-1.5">
          <span className="hidden shrink-0 text-[13px] text-muted sm:inline">{greeting}</span>
          <span className="truncate font-display text-[17px] font-extrabold tracking-tight text-brand-ink">{profileName}</span>
          <span title={rankName} className="shrink-0 self-center">
            <Crown className="h-4 w-4 text-xp-dark dark:text-xp" />
          </span>
        </span>
        <span className="block truncate text-[12px] text-muted">
          <BoldNumber text={t('topbar.xp', { n: '\u0000', rank: rankName })} value={formatNumber(xp)} />
          <span className="mx-1.5">·</span>
          <BoldNumber text={t('topbar.streak', { n: '\u0000' })} value={formatNumber(streak)} />
        </span>
      </span>
    </Link>
  )
}

export default function TopBar({ theme, onToggleTheme }) {
  const { t, language, setLanguage, languages } = useI18n()
  const { canInstall, install } = useInstallPrompt()
  const auth = useAuth()

  return (
    <div className="border-b-[1.5px] border-line bg-card">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2.5 sm:px-6">
        <ProfileCard />

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event('open-command-palette'))}
            className={`${iconButton} gap-1.5 text-[12.5px] font-semibold sm:w-auto sm:px-3`}
            aria-label={t('palette.button')}
            title={`${t('palette.button')} (Ctrl+K)`}
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{t('palette.button')}</span>
            <kbd className="hidden rounded border border-line-strong bg-page px-1.5 py-0.5 font-mono text-[10px] text-muted md:inline">Ctrl K</kbd>
          </button>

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
              <button type="button" onClick={install} className={`${iconButton} gap-1.5 text-[12.5px] font-bold sm:w-auto sm:px-3`}>
                <Download className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only sm:not-sr-only">{t('header.install')}</span>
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
              className={`${iconButton} gap-1.5 text-[12.5px] font-bold sm:w-auto sm:px-3`}
              title={t('auth.logoutAs', { name: auth.user.displayName })}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden max-w-32 truncate sm:inline">{auth.user.displayName}</span>
              <span className="sr-only">{t('auth.logout')}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
