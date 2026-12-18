// /cheatsheets  printable quick references (blueprint #76) + searchable Linux Command Reference.
import { FileText, Printer, Search, Terminal } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { usePartOn } from '../admin/Part.jsx'
import { Card, PageHeader, monoTag, secondaryButton } from '../components/ui.jsx'
import { COMMANDS, COMMAND_CATEGORIES, pickCmdDesc } from '../data/commands.js'
import { useCheatSheets } from '../data/localized.js'
import { useI18n } from '../i18n/I18nProvider.jsx'

export default function CheatSheetsPage() {
  const { t, language } = useI18n()
  const partOn = usePartOn()
  const CHEAT_SHEETS = useCheatSheets()
  const sheets = CHEAT_SHEETS.filter((item) => partOn(`cheatsheets.${item.id}`))
  const [sheetId, setSheetId] = useState(CHEAT_SHEETS[0].id)
  const [sheetQuery, setSheetQuery] = useState('')
  const [cmdQuery, setCmdQuery] = useState('')
  const [cmdCat, setCmdCat] = useState('all')
  const isCommands = sheetId === '__commands'
  const sheet = isCommands ? null : sheets.find((item) => item.id === sheetId) ?? sheets[0]

  const sq = sheetQuery.trim().toLowerCase()
  const visibleSections = sheet
    ? sheet.sections
        .map((section) => ({
          ...section,
          rows: sq
            ? section.rows.filter(([term, meaning]) => `${term} ${meaning}`.toLowerCase().includes(sq))
            : section.rows,
        }))
        .filter((section) => section.rows.length > 0)
    : []

  const q = cmdQuery.trim().toLowerCase()
  const filteredCommands = COMMANDS.filter(
    (c) =>
      (cmdCat === 'all' || c.cat === cmdCat) &&
      (!q || c.cmd.includes(q) || c.example.toLowerCase().includes(q) || pickCmdDesc(c, language).toLowerCase().includes(q)),
  )

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 pb-6">
      <div className="print:hidden">
        <PageHeader icon={FileText} title={t('nav.cheatsheets')} intro={t('cheatsheets.intro')} />
      </div>

      {/* Topic selector bar */}
      <Card className="p-4 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
          <span className="text-xs font-extrabold uppercase tracking-wide text-muted">{t('nav.cheatsheets')}</span>
          <span className={monoTag}>{sheets.length + 1}</span>
        </div>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label={t('nav.cheatsheets')}>
          {sheets.map((item) => {
            const active = !isCommands && item.id === sheet?.id
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSheetId(item.id)
                  setSheetQuery('')
                }}
                className={`rounded-xl border-[1.5px] px-3 py-1.5 text-xs font-bold transition sm:text-sm ${
                  active
                    ? 'border-brand bg-brand text-on-brand'
                    : 'border-line-strong bg-surface/60 text-ink hover:border-brand/50 hover:bg-hover'
                }`}
              >
                {item.title}
              </button>
            )
          })}
          <button
            type="button"
            role="tab"
            aria-selected={isCommands}
            onClick={() => setSheetId('__commands')}
            className={`inline-flex items-center gap-1.5 rounded-xl border-[1.5px] px-3 py-1.5 text-xs font-bold transition sm:text-sm ${
              isCommands
                ? 'border-brand bg-brand text-on-brand'
                : 'border-line-strong bg-surface/60 text-ink hover:border-brand/50 hover:bg-hover'
            }`}
          >
            <Terminal className="h-3.5 w-3.5" aria-hidden="true" /> {t('sandbox.refTitle')}
          </button>
        </div>
      </Card>

      {isCommands && (
        <Card className="p-5" as="article">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-extrabold">{t('sandbox.refTitle')}</h2>
            <div className="flex flex-wrap items-center gap-2 print:hidden">
              <Link to="/labs/sandbox" className={secondaryButton}>
                <Terminal className="h-4 w-4" aria-hidden="true" /> {t('sandbox.open')}
              </Link>
              <button type="button" onClick={() => window.print()} className={secondaryButton}>
                <Printer className="h-4 w-4" aria-hidden="true" /> {t('cheatsheets.print')}
              </button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3 print:hidden">
            <label className="flex min-w-56 flex-1 items-center gap-2 rounded-xl border-[1.5px] border-line-strong bg-surface px-3 py-2">
              <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
              <input value={cmdQuery} onChange={(e) => setCmdQuery(e.target.value)} placeholder={t('sandbox.refSearch')} className="w-full bg-transparent text-sm outline-none" />
            </label>
            <div className="flex flex-wrap gap-1.5">
              {COMMAND_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCmdCat(cat)}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition ${cmdCat === cat ? 'bg-brand text-on-brand' : 'bg-surface text-muted hover:text-ink'}`}
                >
                  {t(`sandbox.categories.${cat}`)}
                </button>
              ))}
            </div>
          </div>

          <dl className="mt-4 divide-y divide-line">
            {filteredCommands.map((entry) => (
              <div key={entry.cmd} className="grid gap-1 py-2.5 sm:grid-cols-[8rem_15rem_1fr] sm:items-baseline sm:gap-4">
                <dt className="font-mono text-sm font-bold text-brand-ink">{entry.cmd}</dt>
                <dd className="font-mono text-xs text-muted">{entry.example}</dd>
                <dd className="text-sm text-ink">{pickCmdDesc(entry, language)}</dd>
              </div>
            ))}
          </dl>
        </Card>
      )}

      {sheet && (
        <Card className="p-5 print:border-0 print:p-0" as="article">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-extrabold">{sheet.title}</h2>
            <div className="flex flex-wrap items-center gap-2 print:hidden">
              <label className="flex items-center gap-2 rounded-xl border-[1.5px] border-line-strong bg-surface px-3 py-1.5">
                <Search className="h-3.5 w-3.5 shrink-0 text-muted" aria-hidden="true" />
                <input
                  value={sheetQuery}
                  onChange={(e) => setSheetQuery(e.target.value)}
                  placeholder={t('sandbox.refSearch')}
                  className="w-40 bg-transparent text-xs outline-none sm:w-48"
                />
              </label>
              <button type="button" onClick={() => window.print()} className={`${secondaryButton} shrink-0 px-3.5 py-2 text-xs`}>
                <Printer className="h-4 w-4" aria-hidden="true" /> {t('cheatsheets.print')}
              </button>
            </div>
          </div>

          {/* Tidy 2-column grid of self-contained section boxes */}
          <div className="mt-5 grid gap-4 xl:grid-cols-2">
            {visibleSections.map((section) => (
              <section key={section.title} className="break-inside-avoid rounded-2xl border border-line bg-surface/50 p-4">
                <h3 className="font-display text-xs font-extrabold uppercase tracking-wide text-brand-ink">{section.title}</h3>
                <dl className="mt-2.5 divide-y divide-line">
                  {section.rows.map(([term, meaning]) => (
                    <div key={term} className="grid gap-1 py-2 sm:grid-cols-[minmax(8.5rem,11.5rem)_1fr] sm:items-baseline sm:gap-3">
                      <dt className="break-words font-mono text-xs font-bold text-ink sm:text-[13px]">{term}</dt>
                      <dd className="text-xs leading-relaxed text-muted sm:text-sm">{meaning}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
          </div>

          <p className="mt-5 border-t border-line pt-4 text-xs text-muted">{t('cheatsheets.footer')}</p>
        </Card>
      )}
    </div>
  )
}
