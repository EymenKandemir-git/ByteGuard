// Compact sticky top status bar for phones (< 640px), matching the mobile ByteGuard design:
// Left: Byte avatar (-> /profile) | Center: Streak, Gems, Shields pills | Right: Language pill, Bell, Theme.
import { Flame, Gem, Globe, Moon, Shield, Sun } from 'lucide-react'
import { Link } from 'react-router'
import { Part } from '../../admin/Part.jsx'
import { useAuth } from '../../auth/AuthProvider.jsx'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import { getRank, useProgress } from '../../progress.jsx'
import Mascot from '../Mascot.jsx'
import Notifications from './Notifications.jsx'

export default function MobileTopBar({ theme, onToggleTheme }) {
  const { t, language, setLanguage, languages, formatNumber } = useI18n()
  const { streak, gems, shields, xp, name } = useProgress()
  const auth = useAuth()
  const profileName = auth?.user?.displayName || name || t('rail.you')
  const rankName = t(`ranks.${getRank(xp).current.id}`)
  const compactGems =
    gems >= 1000 ? new Intl.NumberFormat(language, { notation: 'compact', maximumFractionDigits: 1 }).format(gems) : formatNumber(gems)

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-card/95 backdrop-blur-md sm:hidden">
      <div className="mx-auto flex h-14 max-w-[480px] items-center justify-between gap-1.5 px-3">
        {/* Left: Byte avatar linking to Profile & Certificates */}
        <Link
          to="/profile"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl transition active:scale-95"
          aria-label={`${t('nav.profile')}: ${profileName}, ${rankName}, ${formatNumber(xp)} XP`}
        >
          <Mascot className="h-9 w-9" />
        </Link>

        {/* Center: Soft pastel pill counters (Streak, Gems, Shields) */}
        <Part id="layout.headerStats">
          <div className="flex min-w-0 items-center gap-1.5">
            <span
              className="inline-flex items-center gap-1 rounded-full bg-amber-100/80 px-2.5 py-1 font-mono text-xs font-extrabold text-amber-800 dark:bg-amber-950/70 dark:text-amber-300"
              title={t('stats.streak')}
            >
              <Flame className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              <span className="tabular-nums">{streak}</span>
              <span className="sr-only">{t('stats.streak')}</span>
            </span>

            <span
              className="inline-flex items-center gap-1 rounded-full bg-sky-100/80 px-2.5 py-1 font-mono text-xs font-extrabold text-sky-800 dark:bg-sky-950/70 dark:text-sky-300"
              title={`${formatNumber(gems)} ${t('stats.gems')}`}
            >
              <Gem className="h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-sky-400" aria-hidden="true" />
              <span className="tabular-nums">{compactGems}</span>
              <span className="sr-only">{t('stats.gems')}</span>
            </span>

            <span
              className="inline-flex items-center gap-1 rounded-full bg-rose-100/80 px-2.5 py-1 font-mono text-xs font-extrabold text-rose-800 dark:bg-rose-950/70 dark:text-rose-300"
              title={t('stats.shields')}
            >
              <Shield className="h-3.5 w-3.5 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
              <span className="tabular-nums">{shields}</span>
              <span className="sr-only">{t('stats.shields')}</span>
            </span>
          </div>
        </Part>

        {/* Right: Language pill, Notifications bell, Theme toggle */}
        <div className="flex shrink-0 items-center gap-1.5">
          <Part id="layout.language">
            <label className="relative inline-flex h-9 cursor-pointer items-center gap-1 rounded-full bg-surface px-2.5 text-xs font-extrabold text-ink transition active:scale-95">
              <Globe className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
              <span className="uppercase">{language}</span>
              <span className="sr-only">{t('header.language')}</span>
              <select
                value={language}
                onChange={(event) => setLanguage(event.target.value)}
                aria-label={t('header.language')}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              >
                {languages.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label}
                  </option>
                ))}
              </select>
            </label>
          </Part>

          <Part id="layout.notifications">
            <Notifications />
          </Part>

          <Part id="layout.theme">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? t('header.switchToLight') : t('header.switchToDark')}
              className="grid h-9 w-9 place-items-center rounded-full bg-surface text-ink transition active:scale-95"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
            </button>
          </Part>
        </div>
      </div>
    </header>
  )
}
