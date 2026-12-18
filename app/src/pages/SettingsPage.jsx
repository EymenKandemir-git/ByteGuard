// /settings  account, appearance & language, learning, sound & motion, reading,
// and "your data" (export, import and delete: easy data control).
import {
  BookOpen,
  Check,
  Database,
  Download,
  Eye,
  Globe,
  LogOut,
  Moon,
  Palette,
  Presentation,
  RotateCcw,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  TriangleAlert,
  Upload,
  Volume2,
  X,
} from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router'
import AccountSecurity from '../auth/AccountSecurity.jsx'
import { useAuth } from '../auth/AuthProvider.jsx'
import { WhatsNewDialog } from '../components/LearnExtras.jsx'
import Mascot from '../components/Mascot.jsx'
import { Card, PageHeader, primaryButton, secondaryButton } from '../components/ui.jsx'
import { LANGUAGES } from '../config.js'
import { activateShowcase, isShowcaseActive, restoreRealProgress } from '../demoPreset.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { DAILY_GOALS, useProgress } from '../progress.jsx'
import { clearReports, loadReports } from '../reports.js'
import { LINE_SPACINGS, TEXT_SIZES, useSettings } from '../settings.jsx'
import { play } from '../sound.js'
import { useTheme } from '../theme.js'

// Section title with a consistent teal-tinted icon badge.
function SectionHead({ icon: Icon, title, badge }) {
  return (
    <div className="flex items-center justify-between gap-3 pb-3">
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-brand-border bg-brand-soft text-brand-ink">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
        <h2 className="font-display text-lg font-extrabold tracking-tight text-ink">{title}</h2>
      </div>
      {badge}
    </div>
  )
}

// An on/off switch with a label, explanation, and subtle row hover.
function Toggle({ checked, onChange, title, text }) {
  return (
    <label className="group -mx-2 flex cursor-pointer items-start justify-between gap-4 rounded-xl px-2 py-3 transition hover:bg-hover/50">
      <span className="min-w-0">
        <span className="block text-sm font-bold text-ink">{title}</span>
        {text && <span className="mt-0.5 block text-xs leading-relaxed text-muted">{text}</span>}
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span
        aria-hidden="true"
        className="relative mt-0.5 h-6 w-11 shrink-0 rounded-full border border-transparent bg-line-strong transition peer-checked:bg-brand peer-focus-visible:ring-2 peer-focus-visible:ring-brand after:absolute after:left-0.5 after:top-0.5 after:h-4.5 after:w-4.5 after:rounded-full after:bg-card after:shadow-sm after:transition peer-checked:after:translate-x-5 peer-checked:after:bg-on-brand"
      />
    </label>
  )
}

// A segmented row or grid of radio options where one is active.
function Choice({ label, options, value, onChange, columns = 'flex' }) {
  const layout = columns === 'grid-2' ? 'grid grid-cols-2 gap-2' : columns === 'grid-3' ? 'grid grid-cols-3 gap-2' : 'flex flex-wrap gap-2'
  return (
    <div className="py-3">
      <p className="text-sm font-bold text-ink">{label}</p>
      <div className={`mt-2 ${layout}`} role="radiogroup" aria-label={label}>
        {options.map((option) => {
          const active = value === option.value
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(option.value)}
              className={`flex items-center justify-center gap-1.5 rounded-xl border-[1.5px] px-3 py-2 text-xs font-bold transition ${
                active
                  ? 'border-brand bg-brand-soft text-brand-ink'
                  : 'border-line-strong bg-surface/60 text-ink hover:border-muted hover:bg-hover'
              }`}
            >
              {active && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
              <span className="truncate">{option.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default function SettingsPage() {
  const [showNews, setShowNews] = useState(false)
  const { t, language, setLanguage } = useI18n()
  const { theme, setTheme } = useTheme()
  const settings = useSettings()
  const progress = useProgress()
  const auth = useAuth()
  const fileInput = useRef(null)
  const [message, setMessage] = useState(null)
  const [showcaseOn, setShowcaseOn] = useState(() => isShowcaseActive())
  const reports = loadReports()

  // Download all progress, settings and portfolio write-ups as a file (GDPR-style data export).
  function exportData() {
    const data = {
      app: 'ByteGuard',
      exported: new Date().toISOString(),
      progress: JSON.parse(localStorage.getItem('progress-v1') ?? '{}'),
      settings: JSON.parse(localStorage.getItem('settings-v1') ?? '{}'),
      portfolio: JSON.parse(localStorage.getItem('portfolio-v1') ?? '{}'),
    }
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'byteguard-progress.json'
    link.click()
    URL.revokeObjectURL(url)
  }

  async function importData(event) {
    const file = event.target.files[0]
    if (!file) return
    try {
      const data = JSON.parse(await file.text())
      if (data.app !== 'ByteGuard' || !data.progress || typeof data.progress !== 'object' || Array.isArray(data.progress)) throw new Error('not ours')
      progress.importData(data.progress)
      if (data.settings && typeof data.settings === 'object' && !Array.isArray(data.settings)) settings.update(data.settings)
      if (data.portfolio && typeof data.portfolio === 'object' && !Array.isArray(data.portfolio)) {
        try {
          localStorage.setItem('portfolio-v1', JSON.stringify(data.portfolio))
        } catch {
          // ignore storage quota errors
        }
      }
      setMessage(t('settings.imported'))
    } catch {
      setMessage(t('settings.importFailed'))
    }
    event.target.value = ''
  }

  function deleteEverything() {
    if (!window.confirm(t(auth?.user ? 'settings.deleteConfirmAccount' : 'settings.deleteConfirm'))) return
    progress.deleteEverything()
    clearReports()
    localStorage.removeItem('portfolio-v1')
    setMessage(t('settings.deleted'))
  }

  async function copyReports() {
    try {
      await navigator.clipboard.writeText(JSON.stringify(reports, null, 2))
      setMessage(t('settings.reportsCopied'))
    } catch {
      setMessage(t('settings.importFailed'))
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 pb-6">
      <PageHeader icon={Settings} title={t('nav.settings')} intro={t('settings.intro')} />

      {message && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-brand-border bg-brand-soft px-4 py-3 text-sm font-bold text-brand-ink" role="status">
          <span>{message}</span>
          <button
            type="button"
            onClick={() => setMessage(null)}
            className="rounded-lg p-1 text-brand-ink hover:bg-brand/15"
            aria-label={t('lesson.close')}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="grid items-start gap-5 xl:grid-cols-2">
        {/* Left column: Account, Learning, Sound & Motion */}
        <div className="space-y-5">
          {auth?.user && (
            <Card className="space-y-4 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border-[1.5px] border-brand-border bg-brand-soft">
                    <Mascot className="h-9 w-9" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="flex flex-wrap items-center gap-2 font-display text-lg font-extrabold text-ink">
                      {t('auth.account')}
                      {auth.isAdmin && (
                        <span className="rounded-md border border-brand-border bg-brand-soft px-1.5 py-0.5 font-mono text-[11px] font-bold text-brand-ink">
                          {t('auth.adminBadge')}
                        </span>
                      )}
                    </h2>
                    <p className="truncate text-xs font-semibold text-muted">
                      {t('auth.loggedInAs', { name: auth.user.displayName, email: auth.user.email })}
                    </p>
                  </div>
                </div>
                <button type="button" onClick={auth.logout} className={`${secondaryButton} px-3.5 py-2 text-xs`}>
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  {t('auth.logout')}
                </button>
              </div>
              <p className="rounded-xl border border-line bg-surface/60 px-3 py-2 text-xs text-muted">
                {t(auth.offline ? 'auth.offlineText' : 'auth.accountText')}
              </p>
              <AccountSecurity />
            </Card>
          )}

          <Card className="p-5">
            <SectionHead icon={BookOpen} title={t('settings.learning')} />
            <div className="divide-y divide-line">
              <Choice
                label={t('settings.dailyGoal')}
                columns="grid-2"
                value={progress.dailyGoal}
                onChange={(dailyGoal) => progress.update({ dailyGoal })}
                options={DAILY_GOALS.map((xp, i) => ({ value: xp, label: `${t(`onboarding.daily.levels.${i}`)} · ${xp} XP` }))}
              />
              <Toggle
                checked={settings.unlimitedShields}
                onChange={(unlimitedShields) => settings.update({ unlimitedShields })}
                title={t('settings.unlimitedShields')}
                text={t('settings.unlimitedShieldsText')}
              />
              {auth?.user && (
                <Toggle
                  checked={progress.leagueName === true}
                  onChange={(leagueName) => progress.update({ leagueName })}
                  title={t('settings.leagueName')}
                  text={t('settings.leagueNameText')}
                />
              )}
            </div>
          </Card>

          <Card className="p-5">
            <SectionHead icon={Volume2} title={t('settings.soundMotion')} />
            <div className="divide-y divide-line">
              <Toggle
                checked={settings.sound}
                onChange={(sound) => {
                  settings.update({ sound })
                  play('correct', sound)
                }}
                title={t('settings.sound')}
                text={t('settings.soundText')}
              />
              <Toggle
                checked={settings.motion === 'off'}
                onChange={(off) => settings.update({ motion: off ? 'off' : 'system' })}
                title={t('settings.motionOff')}
                text={t('settings.motionText')}
              />
            </div>
          </Card>

          <Card className="p-5">
            <SectionHead
              icon={Presentation}
              title={t('profile.juryDemo.title')}
              badge={
                showcaseOn && (
                  <span className="rounded-md border border-brand-border bg-brand-soft px-2 py-0.5 font-mono text-[11px] font-bold text-brand-ink">
                    {t('profile.juryDemo.activeBadge')}
                  </span>
                )
              }
            />
            <p className="text-xs leading-relaxed text-muted">{t('profile.juryDemo.text')}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {showcaseOn ? (
                <button
                  type="button"
                  onClick={() => {
                    restoreRealProgress(progress.importData)
                    setShowcaseOn(isShowcaseActive())
                  }}
                  className={`${primaryButton} px-4 py-2 text-xs`}
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  {t('profile.juryDemo.restore')}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    activateShowcase(progress.importData)
                    setShowcaseOn(isShowcaseActive())
                  }}
                  className={`${primaryButton} px-4 py-2 text-xs`}
                >
                  <Presentation className="h-4 w-4" aria-hidden="true" />
                  {t('profile.juryDemo.activate')}
                </button>
              )}
            </div>
            <div className="mt-4 border-t border-line pt-1">
              <Toggle
                checked={Boolean(progress.unlockAll)}
                onChange={(on) => progress.setUnlockAll(on)}
                title={t('profile.demo.toggle')}
                text={t('profile.demo.text')}
              />
            </div>
          </Card>
        </div>

        {/* Right column: Appearance & Language, Reading, Your Data */}
        <div className="space-y-5">
          <Card className="p-5">
            <SectionHead icon={Palette} title={t('settings.appearance')} />
            <div className="divide-y divide-line">
              <div className="py-3">
                <p className="text-sm font-bold text-ink">{t('settings.theme')}</p>
                <div className="mt-2 grid grid-cols-2 gap-2" role="radiogroup" aria-label={t('settings.theme')}>
                  {[
                    { value: 'light', icon: Sun, label: t('settings.themeLight') },
                    { value: 'dark', icon: Moon, label: t('settings.themeDark') },
                  ].map(({ value, icon: ModeIcon, label }) => {
                    const active = theme === value
                    return (
                      <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setTheme(value)}
                        className={`flex items-center justify-center gap-2 rounded-xl border-[1.5px] px-3 py-2 text-xs font-bold transition ${
                          active
                            ? 'border-brand bg-brand-soft text-brand-ink'
                            : 'border-line-strong bg-surface/60 text-ink hover:border-muted hover:bg-hover'
                        }`}
                      >
                        <ModeIcon className="h-4 w-4" aria-hidden="true" />
                        {label}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="py-3">
                <p className="flex items-center gap-1.5 text-sm font-bold text-ink">
                  <Globe className="h-3.5 w-3.5 text-muted" aria-hidden="true" /> {t('settings.language')}
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3" role="radiogroup" aria-label={t('settings.language')}>
                  {LANGUAGES.map((lang) => {
                    const active = language === lang.code
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setLanguage(lang.code)}
                        className={`flex items-center justify-center gap-1.5 rounded-xl border-[1.5px] px-3 py-2 text-xs font-bold transition ${
                          active
                            ? 'border-brand bg-brand-soft text-brand-ink'
                            : 'border-line-strong bg-surface/60 text-ink hover:border-muted hover:bg-hover'
                        }`}
                      >
                        {active && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                        {lang.label}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <SectionHead icon={Eye} title={t('settings.reading')} />
            <div className="divide-y divide-line">
              <Choice
                label={t('settings.textSize')}
                columns="grid-3"
                value={settings.textSize}
                onChange={(textSize) => settings.update({ textSize })}
                options={Object.keys(TEXT_SIZES).map((size) => ({ value: size, label: t(`settings.sizes.${size}`) }))}
              />
              <Choice
                label={t('settings.lineSpacing')}
                columns="grid-3"
                value={settings.lineSpacing}
                onChange={(lineSpacing) => settings.update({ lineSpacing })}
                options={LINE_SPACINGS.map((spacing) => ({ value: spacing, label: t(`settings.spacings.${spacing}`) }))}
              />
              <Toggle
                checked={settings.readableFont}
                onChange={(readableFont) => settings.update({ readableFont })}
                title={t('settings.readableFont')}
                text={t('settings.readableFontText')}
              />
              <Toggle
                checked={settings.dataSaver}
                onChange={(dataSaver) => settings.update({ dataSaver })}
                title={t('settings.dataSaver')}
                text={t('settings.dataSaverText')}
              />
            </div>
          </Card>

          <Card className="space-y-4 p-5">
            <SectionHead icon={Database} title={t('settings.data')} />
            <p className="text-xs leading-relaxed text-muted">{t(auth?.user ? 'settings.dataTextAccount' : 'settings.dataText')}</p>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button type="button" onClick={exportData} className={`${secondaryButton} w-full`}>
                <Download className="h-4 w-4 text-brand-ink" aria-hidden="true" /> {t('settings.export')}
              </button>
              <button type="button" onClick={() => fileInput.current.click()} className={`${secondaryButton} w-full`}>
                <Upload className="h-4 w-4 text-brand-ink" aria-hidden="true" /> {t('settings.import')}
              </button>
              <input ref={fileInput} type="file" accept="application/json,.json" className="hidden" onChange={importData} />
            </div>

            {reports.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface/60 px-3.5 py-2.5 text-xs">
                <span className="font-bold text-ink">{t('settings.reports', { n: reports.length })}</span>
                <button type="button" onClick={copyReports} className="font-bold text-brand-ink hover:underline">
                  {t('settings.copyReports')}
                </button>
              </div>
            )}

            <div className="rounded-xl border border-shield-bd bg-shield-bg p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-shield-tx">
                    <TriangleAlert className="h-3.5 w-3.5" aria-hidden="true" /> {t('settings.dangerZone')}
                  </p>
                  <p className="mt-0.5 text-xs text-muted">{t('settings.dangerText')}</p>
                </div>
                <button
                  type="button"
                  onClick={deleteEverything}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border-[1.5px] border-shield-bd bg-card px-3.5 py-2 text-xs font-bold text-shield-tx transition hover:border-alert hover:bg-alert hover:text-white active:scale-[0.985]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> {t('settings.delete')}
                </button>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Footer links: What's new & Admin panel */}
      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
        <button type="button" onClick={() => setShowNews(true)} className={`${secondaryButton} px-3.5 py-2 text-xs`}>
          <Sparkles className="h-3.5 w-3.5 text-brand-ink" aria-hidden="true" /> {t('whatsNew.title')}
        </button>
        <Link to="/admin" className={`${secondaryButton} px-3.5 py-2 text-xs`}>
          <ShieldCheck className="h-3.5 w-3.5 text-brand-ink" aria-hidden="true" /> {t('settings.adminLink')}
        </Link>
      </div>

      <WhatsNewDialog open={showNews} onClose={() => setShowNews(false)} />
    </div>
  )
}
