// /settings  learning, sound and motion, reading, and "your data"
// (export, import and delete: the blueprint asks to make data control easy).
import { Download, LogOut, Settings, ShieldCheck, Sparkles, Trash2, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router'
import AccountSecurity from '../auth/AccountSecurity.jsx'
import { useAuth } from '../auth/AuthProvider.jsx'
import { WhatsNewDialog } from '../components/LearnExtras.jsx'
import { Card, PageHeader, secondaryButton } from '../components/ui.jsx'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { DAILY_GOALS, useProgress } from '../progress.jsx'
import { clearReports, loadReports } from '../reports.js'
import { LINE_SPACINGS, TEXT_SIZES, useSettings } from '../settings.jsx'
import { play } from '../sound.js'

// An on/off switch with a label and explanation.
function Toggle({ checked, onChange, title, text }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 py-3">
      <span>
        <span className="block font-bold">{title}</span>
        {text && <span className="block text-sm text-muted">{text}</span>}
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span
        aria-hidden="true"
        className="relative mt-1 h-7 w-12 shrink-0 rounded-full bg-slate-300 transition peer-checked:bg-brand peer-focus-visible:ring-2 peer-focus-visible:ring-brand dark:bg-slate-600 after:absolute after:left-1 after:top-1 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-5"
      />
    </label>
  )
}

// A row of buttons where one is selected.
function Choice({ label, options, value, onChange }) {
  return (
    <div className="py-3">
      <p className="font-bold">{label}</p>
      <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label={label}>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={value === option.value}
            onClick={() => onChange(option.value)}
            className={`rounded-xl border-[1.5px] px-3 py-1.5 text-sm font-bold ${
              value === option.value ? 'border-brand bg-brand/10 text-brand-ink' : 'border-line-strong'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function SettingsPage() {
  const [showNews, setShowNews] = useState(false)
  const { t } = useI18n()
  const settings = useSettings()
  const progress = useProgress()
  const auth = useAuth()
  const fileInput = useRef(null)
  const [message, setMessage] = useState(null)
  const reports = loadReports()

  // Download all progress and settings as a file (a GDPR-style data export).
  function exportData() {
    const data = {
      app: 'ByteGuard',
      exported: new Date().toISOString(),
      progress: JSON.parse(localStorage.getItem('progress-v1') ?? '{}'),
      settings: JSON.parse(localStorage.getItem('settings-v1') ?? '{}'),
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
      if (data.app !== 'ByteGuard' || typeof data.progress !== 'object') throw new Error('not ours')
      progress.importData(data.progress)
      if (data.settings) settings.update(data.settings)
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
    setMessage(t('settings.deleted'))
  }

  async function copyReports() {
    await navigator.clipboard.writeText(JSON.stringify(reports, null, 2))
    setMessage(t('settings.reportsCopied'))
  }

  return (
    <div className="page-grid items-start pb-6">
      <PageHeader icon={Settings} title={t('nav.settings')} intro={t('settings.intro')} />

      {message && (
        <p className="rounded-xl bg-brand/15 px-4 py-2 text-sm font-bold text-brand-ink" role="status">
          {message}
        </p>
      )}

      {/* The account (only when the ByteGuard server runs and someone is logged in) */}
      {auth?.user && (
        <Card className="space-y-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="flex items-center gap-2 font-display text-lg font-extrabold">
                {t('auth.account')}
                {auth.isAdmin && (
                  <span className="rounded-md border-[1.5px] border-brand-border bg-brand-soft px-1.5 py-0.5 font-mono text-[11px] font-bold text-brand-ink">
                    {t('auth.adminBadge')}
                  </span>
                )}
              </h2>
              <p className="truncate text-sm text-muted">{t('auth.loggedInAs', { name: auth.user.displayName, email: auth.user.email })}</p>
              <p className="text-sm text-muted">{t(auth.offline ? 'auth.offlineText' : 'auth.accountText')}</p>
            </div>
            <button type="button" onClick={auth.logout} className={secondaryButton}>
              <LogOut className="h-4 w-4" aria-hidden="true" />
              {t('auth.logout')}
            </button>
          </div>
          <AccountSecurity />
        </Card>
      )}

      <Card className="divide-y divide-slate-200 p-5 dark:divide-line">
        <h2 className="pb-2 font-display text-lg font-extrabold">{t('settings.learning')}</h2>
        <Choice
          label={t('settings.dailyGoal')}
          value={progress.dailyGoal}
          onChange={(dailyGoal) => progress.update({ dailyGoal })}
          options={DAILY_GOALS.map((xp, i) => ({ value: xp, label: `${t(`onboarding.daily.levels.${i}`)} (${xp} XP)` }))}
        />
        <Toggle
          checked={settings.unlimitedShields}
          onChange={(unlimitedShields) => settings.update({ unlimitedShields })}
          title={t('settings.unlimitedShields')}
          text={t('settings.unlimitedShieldsText')}
        />
        {/* The weekly league is online, so only with an account */}
        {auth?.user && (
          <Toggle
            checked={progress.leagueName === true}
            onChange={(leagueName) => progress.update({ leagueName })}
            title={t('settings.leagueName')}
            text={t('settings.leagueNameText')}
          />
        )}
      </Card>

      <Card className="divide-y divide-slate-200 p-5 dark:divide-line">
        <h2 className="pb-2 font-display text-lg font-extrabold">{t('settings.soundMotion')}</h2>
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
      </Card>

      <Card className="divide-y divide-slate-200 p-5 dark:divide-line">
        <h2 className="pb-2 font-display text-lg font-extrabold">{t('settings.reading')}</h2>
        <Choice
          label={t('settings.textSize')}
          value={settings.textSize}
          onChange={(textSize) => settings.update({ textSize })}
          options={Object.keys(TEXT_SIZES).map((size) => ({ value: size, label: t(`settings.sizes.${size}`) }))}
        />
        <Toggle
          checked={settings.readableFont}
          onChange={(readableFont) => settings.update({ readableFont })}
          title={t('settings.readableFont')}
          text={t('settings.readableFontText')}
        />
        <Choice
          label={t('settings.lineSpacing')}
          value={settings.lineSpacing}
          onChange={(lineSpacing) => settings.update({ lineSpacing })}
          options={LINE_SPACINGS.map((spacing) => ({ value: spacing, label: t(`settings.spacings.${spacing}`) }))}
        />
        <Toggle
          checked={settings.dataSaver}
          onChange={(dataSaver) => settings.update({ dataSaver })}
          title={t('settings.dataSaver')}
          text={t('settings.dataSaverText')}
        />
      </Card>

      <Card className="space-y-3 p-5">
        <h2 className="font-display text-lg font-extrabold">{t('settings.data')}</h2>
        <p className="text-sm text-muted">{t(auth?.user ? 'settings.dataTextAccount' : 'settings.dataText')}</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={exportData} className={secondaryButton}>
            <Download className="h-4 w-4" aria-hidden="true" /> {t('settings.export')}
          </button>
          <button type="button" onClick={() => fileInput.current.click()} className={secondaryButton}>
            <Upload className="h-4 w-4" aria-hidden="true" /> {t('settings.import')}
          </button>
          <input ref={fileInput} type="file" accept="application/json,.json" className="hidden" onChange={importData} />
        </div>
        {reports.length > 0 && (
          <div className="flex flex-wrap items-center gap-3 rounded-xl bg-slate-100 p-3 text-sm dark:bg-slate-800">
            <span className="font-bold">{t('settings.reports', { n: reports.length })}</span>
            <button type="button" onClick={copyReports} className="font-bold text-brand-dark underline dark:text-brand">
              {t('settings.copyReports')}
            </button>
          </div>
        )}
        <button
          type="button"
          onClick={deleteEverything}
          className="btn-3d inline-flex items-center gap-2 rounded-2xl border-alert/50 bg-white px-5 py-3 font-display text-sm font-extrabold text-alert dark:bg-card-dark"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" /> {t('settings.delete')}
        </button>
      </Card>

      {/* For the team: the admin panel (PIN protected) */}
      <p className="flex flex-wrap justify-center gap-5 pb-4 text-center text-sm">
        <button type="button" onClick={() => setShowNews(true)} className="inline-flex items-center gap-1.5 font-bold text-slate-500 hover:underline dark:text-slate-400">
          <Sparkles className="h-4 w-4" aria-hidden="true" /> {t('whatsNew.title')}
        </button>
        <Link to="/admin" className="inline-flex items-center gap-1.5 font-bold text-slate-500 hover:underline dark:text-slate-400">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" /> {t('settings.adminLink')}
        </Link>
      </p>
      <WhatsNewDialog open={showNews} onClose={() => setShowNews(false)} />
    </div>
  )
}
