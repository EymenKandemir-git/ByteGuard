// /admin/:section  the admin panel. Sections:
//   overview  - numbers at a glance
//   pages     - switch every page and every part of a page on or off
//   units     - hide whole units from the learning path
//   pool      - the question pool for every topic (AdminPool.jsx)
//   texts     - change any text on the website, per language
//   rules     - learning rules (shields, pass mark, exam size...)
//   announce  - a banner on the Learn page
//   reports   - problems reported by learners
//   stats     - what this device's learner finds hard
//   backup    - export / import / reset the admin settings, change the PIN
import {
  BarChart3,
  Database,
  Eye,
  EyeOff,
  FileText,
  Flag,
  LayoutDashboard,
  Lock,
  Megaphone,
  Puzzle,
  Save,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Type,
} from 'lucide-react'
import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { api } from '../auth/api.js'
import { Link, NavLink, Navigate, useLocation, useParams } from 'react-router'
import Mascot from '../components/Mascot.jsx'
import { Card, primaryButton, secondaryButton } from '../components/ui.jsx'
import { TRACKS } from '../data/units.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import en from '../i18n/locales/en.json'
import { useProgress } from '../progress.jsx'
import { deleteReport, loadReports, setReportResolved } from '../reports.js'
import { Announcement } from './Part.jsx'
import { ADMIN_PAGES } from './registry.js'
import { RULE_DEFAULTS, flushAdminSave, getConfig, isPageOn, isPartOn, isUnitOn, resetConfig, rule, setConfig, sha256, useAdmin, useServerStatus } from './store.js'
import { useAuth } from '../auth/AuthProvider.jsx'
import { API_ENABLED } from '../config.js'

const AdminPool = lazy(() => import('./AdminPool.jsx'))

const SECTIONS = [
  { id: 'overview', icon: LayoutDashboard },
  { id: 'pages', icon: Eye },
  { id: 'units', icon: Database },
  { id: 'pool', icon: Puzzle },
  { id: 'texts', icon: Type },
  { id: 'rules', icon: SlidersHorizontal },
  { id: 'announce', icon: Megaphone },
  { id: 'reports', icon: Flag },
  { id: 'stats', icon: BarChart3 },
  { id: 'backup', icon: Settings2 },
]
const UNLOCK_KEY = 'admin-unlocked'

// An on/off switch with a label.
export function Toggle({ on, onChange, label, disabled }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition disabled:opacity-40 ${on ? 'bg-brand' : 'bg-slate-300 dark:bg-slate-600'}`}
    >
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? 'left-5' : 'left-0.5'}`} />
    </button>
  )
}

const input = 'w-full rounded-xl border-[1.5px] border-slate-300 bg-white px-3 py-2 text-sm dark:border-line-strong dark:bg-midnight'

// ---------- PIN ----------
function PinGate({ onUnlock }) {
  const { t } = useI18n()
  const config = useAdmin()
  const creating = !config.pinHash
  const [pin, setPin] = useState('')
  const [repeat, setRepeat] = useState('')
  const [error, setError] = useState('')

  async function submit(event) {
    event.preventDefault()
    if (creating) {
      if (pin.length < 4) return setError(t('admin.pin.tooShort'))
      if (pin !== repeat) return setError(t('admin.pin.noMatch'))
      const hash = await sha256(pin)
      setConfig((c) => ({ ...c, pinHash: hash }))
      sessionStorage.setItem(UNLOCK_KEY, hash)
      onUnlock()
      return
    }
    const hash = await sha256(pin)
    if (hash !== config.pinHash) return setError(t('admin.pin.wrong'))
    sessionStorage.setItem(UNLOCK_KEY, hash)
    onUnlock()
  }

  return (
    <main id="main" className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-4 px-6">
      <Mascot className="mx-auto h-20 w-20" mood="thinking" />
      <h1 className="text-center font-display text-2xl font-extrabold">{t(creating ? 'admin.pin.createTitle' : 'admin.pin.title')}</h1>
      <p className="text-center text-sm text-muted">{t(creating ? 'admin.pin.createText' : 'admin.pin.text')}</p>
      <form onSubmit={submit} className="space-y-3">
        <label className="block text-sm font-bold">
          {t('admin.pin.label')}
          <input type="password" inputMode="numeric" autoComplete="off" value={pin} onChange={(e) => setPin(e.target.value)} className={`${input} mt-1`} autoFocus />
        </label>
        {creating && (
          <label className="block text-sm font-bold">
            {t('admin.pin.repeat')}
            <input type="password" inputMode="numeric" autoComplete="off" value={repeat} onChange={(e) => setRepeat(e.target.value)} className={`${input} mt-1`} />
          </label>
        )}
        {error && <p className="text-sm font-semibold text-alert" role="alert">{error}</p>}
        <button type="submit" className={`${primaryButton} w-full`}>
          <Lock className="h-4 w-4" aria-hidden="true" /> {t(creating ? 'admin.pin.create' : 'admin.pin.unlock')}
        </button>
      </form>
      <p className="text-center text-xs text-slate-500">{t('admin.pin.note')}</p>
      <Link to="/learn" className="text-center text-sm font-bold text-brand-dark underline dark:text-brand">{t('admin.backToSite')}</Link>
    </main>
  )
}

// ---------- Sections ----------
function Overview() {
  const { t } = useI18n()
  const config = useAdmin()
  const reports = loadReports()
  const units = TRACKS.flatMap((track) => track.units)
  const hiddenPages = ADMIN_PAGES.filter((page) => page.page !== false && !isPageOn(page.id, config)).length
  const hiddenParts = Object.values(config.parts).filter((on) => on === false).length
  const tiles = [
    [t('admin.overview.units'), units.length, `${units.filter((u) => !isUnitOn(u.id, config)).length} ${t('admin.overview.hidden')}`],
    [t('admin.overview.lessons'), units.reduce((n, u) => n + u.steps.length, 0), ''],
    [t('admin.overview.custom'), config.questions.custom.length, ''],
    [t('admin.overview.edited'), Object.keys(config.questions.overrides).length, ''],
    [t('admin.overview.hiddenPages'), hiddenPages, `${hiddenParts} ${t('admin.overview.parts')}`],
    [t('admin.overview.reports'), reports.filter((r) => !r.resolved).length, `${reports.length} ${t('admin.overview.total')}`],
  ]
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {tiles.map(([label, value, sub]) => (
          <Card key={label} className="p-4">
            <p className="text-xs font-bold text-muted">{label}</p>
            <p className="font-display text-3xl font-extrabold tabular-nums">{value}</p>
            {sub && <p className="text-xs text-slate-500">{sub}</p>}
          </Card>
        ))}
      </div>
      <Card className="p-5 text-sm leading-relaxed">
        <h2 className="font-display text-lg font-extrabold">{t('admin.overview.howTitle')}</h2>
        <p className="mt-2">{t(API_ENABLED ? 'admin.overview.how1Server' : 'admin.overview.how1')}</p>
        <p className="mt-2">{t(API_ENABLED ? 'admin.overview.how2Server' : 'admin.overview.how2')}</p>
      </Card>
    </div>
  )
}

function PagesSection() {
  const { t } = useI18n()
  const config = useAdmin()
  const setPage = (id, on) => setConfig((c) => ({ ...c, pages: { ...c.pages, [id]: on } }))
  const setPart = (id, on) => setConfig((c) => ({ ...c, parts: { ...c.parts, [id]: on } }))
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">{t('admin.pages.intro')}</p>
      <button type="button" className={secondaryButton} onClick={() => setConfig((c) => ({ ...c, pages: {}, parts: {} }))}>
        {t('admin.pages.allOn')}
      </button>
      {ADMIN_PAGES.map((page) => {
        const pageOn = isPageOn(page.id, config)
        return (
          <Card key={page.id} className="p-4">
            <div className="flex items-center gap-3">
              <h2 className="flex-1 font-display text-lg font-extrabold">{t(`admin.pages.names.${page.id}`)}</h2>
              {page.path && (
                <Link to={page.path} className="text-xs font-bold text-brand-dark underline dark:text-brand">
                  {t('admin.open')}
                </Link>
              )}
              {page.page !== false && (
                <Toggle on={pageOn} disabled={page.locked} onChange={(on) => setPage(page.id, on)} label={t('admin.pages.pageSwitch', { page: t(`admin.pages.names.${page.id}`) })} />
              )}
            </div>
            {page.locked && <p className="text-xs text-slate-500">{t('admin.pages.locked')}</p>}
            {page.parts.length > 0 && (
              <ul className={`mt-3 grid gap-2 sm:grid-cols-2 ${pageOn ? '' : 'opacity-50'}`}>
                {page.parts.map((part) => {
                  const id = `${page.id}.${part}`
                  const label = t(`admin.parts.${page.id}.${part}`)
                  return (
                    <li key={id} className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 dark:bg-midnight">
                      {isPartOn(id, config) ? <Eye className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" /> : <EyeOff className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />}
                      <span className="flex-1 text-sm font-semibold">{label}</span>
                      <Toggle on={isPartOn(id, config)} onChange={(on) => setPart(id, on)} label={label} />
                    </li>
                  )
                })}
              </ul>
            )}
          </Card>
        )
      })}
    </div>
  )
}

function UnitsSection() {
  const { t } = useI18n()
  const config = useAdmin()
  const setUnit = (id, on) => setConfig((c) => ({ ...c, units: { ...c.units, [id]: on } }))
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">{t('admin.units.intro')}</p>
      {TRACKS.map((track) => (
        <Card key={track.id} className="p-4">
          <h2 className="font-display text-lg font-extrabold">{t(`learn.tracks.${track.id}.title`)}</h2>
          <ul className="mt-3 space-y-2">
            {track.units.map((unit) => (
              <li key={unit.id} className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2 dark:bg-midnight">
                <span className="flex-1">
                  <span className="block font-semibold">{t(`learn.units.${unit.id}.title`)}</span>
                  <span className="text-xs text-slate-500">{t('admin.units.steps', { n: unit.steps.length, stage: t(`learn.stages.${unit.stage}`) })}</span>
                </span>
                <Link to={`/admin/pool?topic=${unit.id}`} className="text-xs font-bold text-brand-dark underline dark:text-brand">{t('admin.units.questions')}</Link>
                <Toggle on={isUnitOn(unit.id, config)} onChange={(on) => setUnit(unit.id, on)} label={t(`learn.units.${unit.id}.title`)} />
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  )
}

// Every text key of the English file, flattened: [["nav.learn", "Learn"], ...]
function flatten(object, prefix = '') {
  return Object.entries(object).flatMap(([key, value]) =>
    value && typeof value === 'object' ? flatten(value, `${prefix}${key}.`) : [[`${prefix}${key}`, String(value)]],
  )
}

function TextsSection() {
  const { t, languages } = useI18n()
  const config = useAdmin()
  const all = useMemo(() => flatten(en), [])
  const [query, setQuery] = useState('')
  const [lang, setLang] = useState('*')
  const [onlyChanged, setOnlyChanged] = useState(false)
  const changed = config.texts[lang] ?? {}
  const q = query.trim().toLowerCase()
  const rows = all.filter(([key, value]) => (!onlyChanged || key in changed) && (!q || key.toLowerCase().includes(q) || value.toLowerCase().includes(q) || (changed[key] ?? '').toLowerCase().includes(q))).slice(0, 60)

  function save(key, value) {
    setConfig((c) => {
      const forLang = { ...(c.texts[lang] ?? {}) }
      if (value === null) delete forLang[key]
      else forLang[key] = value
      return { ...c, texts: { ...c.texts, [lang]: forLang } }
    })
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">{t('admin.texts.intro')}</p>
      <div className="flex flex-wrap gap-2">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('admin.texts.search')} className={`${input} min-w-48 flex-1`} aria-label={t('admin.texts.search')} />
        <select value={lang} onChange={(e) => setLang(e.target.value)} className={`${input} w-auto`} aria-label={t('admin.texts.language')}>
          <option value="*">{t('admin.texts.allLanguages')}</option>
          {languages.map((l) => (
            <option key={l.code} value={l.code}>{l.label}</option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={onlyChanged} onChange={(e) => setOnlyChanged(e.target.checked)} className="h-4 w-4 accent-teal-500" /> {t('admin.texts.onlyChanged', { n: Object.keys(changed).length })}
        </label>
      </div>
      <ul className="space-y-2">
        {rows.map(([key, value]) => (
          <li key={`${lang}-${key}`} className="rounded-xl border border-slate-200 bg-white p-3 dark:border-line dark:bg-card-dark">
            <p className="font-mono text-xs text-slate-500">{key}</p>
            <p className="mt-0.5 text-sm text-muted">{value}</p>
            <div className="mt-2 flex gap-2">
              <input
                key={`${lang}-${key}-${changed[key] ?? ''}`}
                defaultValue={changed[key] ?? ''}
                placeholder={t('admin.texts.placeholder')}
                onBlur={(e) => e.target.value.trim() !== (changed[key] ?? '') && save(key, e.target.value.trim() ? e.target.value : null)}
                className={input}
                aria-label={t('admin.texts.newText', { key })}
              />
              {key in changed && (
                <button type="button" className="shrink-0 rounded-xl px-3 text-sm font-bold text-alert" onClick={() => save(key, null)}>
                  {t('admin.texts.undo')}
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
      {rows.length === 60 && <p className="text-xs text-slate-500">{t('admin.texts.more')}</p>}
    </div>
  )
}

function RulesSection() {
  const { t } = useI18n()
  const [values, setValues] = useState(() => Object.fromEntries(Object.keys(RULE_DEFAULTS).map((name) => [name, rule(name)])))
  async function save(event) {
    event.preventDefault()
    const rules = {}
    for (const [name, value] of Object.entries(values)) {
      const number = Number(value)
      if (Number.isFinite(number) && number > 0 && number !== RULE_DEFAULTS[name]) rules[name] = Math.round(number)
    }
    setConfig((c) => ({ ...c, rules }))
    await flushAdminSave()
    window.location.reload() // rules are read when the app starts
  }
  return (
    <form onSubmit={save} className="space-y-4">
      <p className="text-sm text-muted">{t('admin.rules.intro')}</p>
      <Card className="grid gap-4 p-5 sm:grid-cols-2">
        {Object.keys(RULE_DEFAULTS).map((name) => (
          <label key={name} className="block text-sm font-bold">
            {t(`admin.rules.names.${name}`)}
            <input type="number" min={1} value={values[name]} onChange={(e) => setValues({ ...values, [name]: e.target.value })} className={`${input} mt-1`} />
            <span className="mt-0.5 block text-xs font-normal text-slate-500">{t('admin.rules.default', { n: RULE_DEFAULTS[name] })}</span>
          </label>
        ))}
      </Card>
      <div className="flex gap-3">
        <button type="submit" className={primaryButton}>
          <Save className="h-4 w-4" aria-hidden="true" /> {t('admin.rules.save')}
        </button>
        <button type="button" className={secondaryButton} onClick={() => setValues({ ...RULE_DEFAULTS })}>
          {t('admin.rules.defaults')}
        </button>
      </div>
    </form>
  )
}

function AnnounceSection() {
  const { t } = useI18n()
  const config = useAdmin()
  const [text, setText] = useState(config.announcement?.text ?? '')
  const [tone, setTone] = useState(config.announcement?.tone ?? 'info')
  const [saved, setSaved] = useState(false)
  function save(event) {
    event.preventDefault()
    setConfig((c) => ({ ...c, announcement: text.trim() ? { text: text.trim(), tone } : null }))
    setSaved(true)
  }
  return (
    <form onSubmit={save} className="space-y-4">
      <p className="text-sm text-muted">{t('admin.announce.intro')}</p>
      <textarea value={text} onChange={(e) => { setText(e.target.value); setSaved(false) }} rows={3} maxLength={300} className={input} aria-label={t('admin.announce.text')} placeholder={t('admin.announce.placeholder')} />
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t('admin.announce.tone')}>
        {['info', 'success', 'warning'].map((id) => (
          <button key={id} type="button" role="radio" aria-checked={tone === id} onClick={() => setTone(id)} className={`rounded-full border-[1.5px] px-3 py-1 text-sm font-bold ${tone === id ? 'border-brand bg-brand text-on-brand' : 'border-line-strong'}`}>
            {t(`admin.announce.tones.${id}`)}
          </button>
        ))}
      </div>
      {text.trim() && <Announcement announcement={{ text, tone }} />}
      <div className="flex items-center gap-3">
        <button type="submit" className={primaryButton}>{t('admin.announce.save')}</button>
        {saved && <span className="text-sm font-bold text-success-dark dark:text-success" role="status">{t('admin.saved')}</span>}
      </div>
    </form>
  )
}

function ReportsSection() {
  const { t } = useI18n()
  const [reports, setReports] = useState(loadReports)
  const refresh = () => setReports(loadReports())
  if (reports.length === 0) return <p className="text-muted">{t('admin.reports.none')}</p>
  return (
    <ul className="space-y-3">
      {reports.map((report, index) => (
        <li key={`${report.date}-${index}`} className={`rounded-2xl border-[1.5px] p-4 ${report.resolved ? 'border-slate-200 opacity-60 dark:border-line' : 'border-alert/40 bg-card'}`}>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="rounded-full bg-alert/10 px-2 py-0.5 text-xs font-extrabold text-alert">{t(`report.reasons.${report.reason}`)}</span>
            <span className="font-mono text-xs">{report.itemId}</span>
            <span className="ml-auto text-xs text-slate-500">{new Date(report.date).toLocaleString()}</span>
          </div>
          {report.note && <p className="mt-2 text-sm">{report.note}</p>}
          <div className="mt-3 flex flex-wrap gap-3 text-sm font-bold">
            <Link to={`/admin/pool?q=${encodeURIComponent(report.itemId)}`} className="text-brand-dark underline dark:text-brand">{t('admin.reports.open')}</Link>
            <button type="button" onClick={() => { setReportResolved(index, !report.resolved); refresh() }} className="text-success-dark dark:text-success">
              {t(report.resolved ? 'admin.reports.reopen' : 'admin.reports.resolve')}
            </button>
            <button type="button" onClick={() => { deleteReport(index); refresh() }} className="text-alert">{t('admin.reports.delete')}</button>
          </div>
        </li>
      ))}
    </ul>
  )
}

// With the server: totals over every account (the whole class). Without it,
// or while loading: this device's own progress.
function useClassStats() {
  const [stats, setStats] = useState(null)
  useEffect(() => {
    if (!API_ENABLED) return
    let current = true
    api('/admin/stats')
      .then((data) => current && setStats(data))
      .catch(() => {})
    return () => {
      current = false
    }
  }, [])
  return stats
}

function StatsSection() {
  const { t, formatNumber } = useI18n()
  const progress = useProgress()
  const server = useClassStats()
  const units = TRACKS.flatMap((track) => track.units)
  const skills = server?.skills ?? progress.skills
  const hardest = server
    ? server.hardest.map((q) => [q.id, q.ease, q.learners])
    : Object.entries(progress.cards)
        .sort((a, b) => a[1].ease - b[1].ease)
        .slice(0, 8)
        .map(([id, card]) => [id, card.ease, null])
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">{t(server ? 'admin.stats.introServer' : 'admin.stats.intro')}</p>
      {server && (
        <div className="grid grid-cols-2 gap-3">
          <Card className="p-4">
            <p className="text-xs font-bold text-muted">{t('admin.stats.accounts')}</p>
            <p className="font-display text-3xl font-extrabold tabular-nums">{formatNumber(server.accounts)}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs font-bold text-muted">{t('admin.stats.active')}</p>
            <p className="font-display text-3xl font-extrabold tabular-nums">{formatNumber(server.active)}</p>
          </Card>
        </div>
      )}
      <Card className="p-5">
        <h2 className="font-display text-lg font-extrabold">{t('admin.stats.perUnit')}</h2>
        <ul className="mt-3 space-y-2">
          {units.map((unit) => {
            const skill = skills[unit.id]
            const percent = skill?.answered ? Math.round((skill.correct / skill.answered) * 100) : null
            return (
              <li key={unit.id}>
                <div className="flex justify-between text-sm">
                  <span>{t(`learn.units.${unit.id}.title`)}</span>
                  <span className="tabular-nums text-slate-500">
                    {percent === null ? '—' : `${percent}% (${skill.answered})`}
                    {skill?.learners ? ` · ${t('admin.stats.learners', { n: skill.learners })}` : ''}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700" aria-hidden="true">
                  <div className="h-full rounded-full bg-brand-dark dark:bg-brand" style={{ width: `${percent ?? 0}%` }} />
                </div>
              </li>
            )
          })}
        </ul>
      </Card>
      <Card className="p-5">
        <h2 className="font-display text-lg font-extrabold">{t('admin.stats.hardest')}</h2>
        {hardest.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">{t('admin.stats.noData')}</p>
        ) : (
          <ol className="mt-3 space-y-1 text-sm">
            {hardest.map(([id, ease, learners]) => (
              <li key={id} className="flex flex-wrap items-center gap-2">
                <Link to={`/admin/pool?q=${encodeURIComponent(id)}`} className="font-mono text-brand-dark underline dark:text-brand">{id}</Link>
                <span className="text-slate-500">{t('admin.stats.ease', { n: ease.toFixed(2) })}</span>
                {learners !== null && <span className="text-slate-500">· {t('admin.stats.learners', { n: learners })}</span>}
              </li>
            ))}
          </ol>
        )}
      </Card>
    </div>
  )
}

function BackupSection() {
  const { t } = useI18n()
  const [message, setMessage] = useState('')

  function download() {
    const { pinHash, ...rest } = getConfig() // the PIN never leaves the browser
    void pinHash
    const blob = new Blob([JSON.stringify(rest, null, 2)], { type: 'application/json' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = 'defaults.json'
    link.click()
    URL.revokeObjectURL(link.href)
  }

  function importFile(event) {
    const file = event.target.files?.[0]
    if (!file) return
    file.text().then((text) => {
      try {
        const data = JSON.parse(text)
        if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('bad')
        setConfig((c) => ({ ...c, ...data, pinHash: c.pinHash }))
        setMessage(t('admin.backup.imported'))
      } catch {
        setMessage(t('admin.backup.badFile'))
      }
    })
  }

  return (
    <div className="space-y-4">
      <Card className="space-y-3 p-5">
        <h2 className="font-display text-lg font-extrabold">{t('admin.backup.exportTitle')}</h2>
        <p className="text-sm">{t('admin.backup.exportText')}</p>
        <button type="button" className={primaryButton} onClick={download}>
          <FileText className="h-4 w-4" aria-hidden="true" /> {t('admin.backup.export')}
        </button>
      </Card>
      <Card className="space-y-3 p-5">
        <h2 className="font-display text-lg font-extrabold">{t('admin.backup.importTitle')}</h2>
        <input type="file" accept="application/json,.json" onChange={importFile} className="text-sm" aria-label={t('admin.backup.importTitle')} />
        {message && <p className="text-sm font-bold" role="status">{message}</p>}
      </Card>
      <Card className="space-y-3 p-5">
        <h2 className="font-display text-lg font-extrabold">{t('admin.backup.dangerTitle')}</h2>
        <div className="flex flex-wrap gap-3">
          {!API_ENABLED && (
            <button type="button" className={secondaryButton} onClick={() => { setConfig((c) => ({ ...c, pinHash: null })); sessionStorage.removeItem(UNLOCK_KEY); window.location.reload() }}>
              {t('admin.backup.changePin')}
            </button>
          )}
          <button
            type="button"
            className="btn-3d inline-flex items-center rounded-2xl border-alert/50 bg-white px-5 py-3 font-display text-sm font-extrabold text-alert dark:bg-card-dark"
            onClick={async () => {
              if (!window.confirm(t(API_ENABLED ? 'admin.backup.resetConfirmServer' : 'admin.backup.resetConfirm'))) return
              resetConfig()
              sessionStorage.removeItem(UNLOCK_KEY)
              await flushAdminSave()
              window.location.reload()
            }}
          >
            {t('admin.backup.reset')}
          </button>
        </div>
      </Card>
    </div>
  )
}

// With the server: only an account with the admin role may enter (the server
// checks it again on every save). The first account made on a server is the
// admin; more can be added with "npm run make-admin -- e-mail" in server/.
function AccountGate({ children }) {
  const { t } = useI18n()
  const auth = useAuth()
  const location = useLocation()
  if (auth.status === 'loading') return <p className="p-10 text-center text-muted" aria-busy="true">…</p>
  if (auth.status !== 'authenticated') return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (auth.isAdmin) return children
  return (
    <main className="mx-auto mt-16 max-w-sm space-y-4 rounded-2xl border-[1.5px] border-line bg-card p-6 text-center">
      <Lock className="mx-auto h-8 w-8 text-muted" aria-hidden="true" />
      <h1 className="text-xl font-extrabold">{t('admin.notAdminTitle')}</h1>
      <p className="text-sm text-muted">{t('admin.notAdminText')}</p>
      <Link to="/learn" className={primaryButton}>{t('admin.backToSite')}</Link>
    </main>
  )
}

// Shows whether the last change reached the server.
function SaveStatus() {
  const { t } = useI18n()
  const status = useServerStatus()
  if (!API_ENABLED || status === 'idle') return null
  const tone = status === 'saved' ? 'text-brand-ink' : status === 'saving' ? 'text-muted' : 'text-alert'
  return (
    <p role="status" className={`text-xs font-semibold ${tone}`}>
      {t(`admin.save.${status}`)}
    </p>
  )
}

// ---------- Layout ----------
export default function AdminPage() {
  return API_ENABLED ? (
    <AccountGate>
      <AdminPanel />
    </AccountGate>
  ) : (
    <AdminPanel />
  )
}

function AdminPanel() {
  const { t } = useI18n()
  const { section = 'overview' } = useParams()
  const config = useAdmin()
  const [unlocked, setUnlocked] = useState(
    () => API_ENABLED || (Boolean(config.pinHash) && sessionStorage.getItem(UNLOCK_KEY) === config.pinHash),
  )

  if (!unlocked) return <PinGate onUnlock={() => setUnlocked(true)} />
  if (!SECTIONS.some((s) => s.id === section)) return <Navigate to="/admin" replace />

  const body = {
    overview: <Overview />,
    pages: <PagesSection />,
    units: <UnitsSection />,
    pool: (
      <Suspense fallback={<p aria-busy="true">…</p>}>
        <AdminPool />
      </Suspense>
    ),
    texts: <TextsSection />,
    rules: <RulesSection />,
    announce: <AnnounceSection />,
    reports: <ReportsSection />,
    stats: <StatsSection />,
    backup: <BackupSection />,
  }[section]

  return (
    <div className="min-h-screen md:flex">
      <aside className="border-b border-slate-200 bg-white p-3 md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0 md:border-b-0 md:border-r dark:border-line dark:bg-card-dark">
        <div className="flex items-center gap-2 px-2 py-2">
          <ShieldCheck className="h-6 w-6 text-brand" aria-hidden="true" />
          <span className="font-display text-lg font-extrabold">{t('admin.title')}</span>
        </div>
        <nav aria-label={t('admin.title')} className="mt-2 flex gap-1 overflow-x-auto md:flex-col">
          {SECTIONS.map(({ id, icon: Icon }) => (
            <NavLink
              key={id}
              to={id === 'overview' ? '/admin' : `/admin/${id}`}
              end
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${isActive ? 'bg-brand/15 text-brand-ink' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'}`
              }
            >
              <Icon className="h-4 w-4" aria-hidden="true" /> {t(`admin.sections.${id}`)}
            </NavLink>
          ))}
        </nav>
        <div className="mt-4 hidden flex-col gap-2 px-2 md:flex">
          <Link to="/learn" className="text-sm font-bold text-brand-dark underline dark:text-brand">{t('admin.backToSite')}</Link>
          {!API_ENABLED && (
            <button type="button" className="text-left text-sm font-bold text-slate-500" onClick={() => { sessionStorage.removeItem(UNLOCK_KEY); setUnlocked(false) }}>
              {t('admin.lock')}
            </button>
          )}
          <SaveStatus />
        </div>
      </aside>
      <main id="main" className="mx-auto w-full max-w-4xl flex-1 p-4 sm:p-6">
        <h1 className="mb-4 font-display text-2xl font-extrabold">{t(`admin.sections.${section}`)}</h1>
        {body}
      </main>
    </div>
  )
}
