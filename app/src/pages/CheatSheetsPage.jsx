// /cheatsheets  printable quick references (blueprint #76).
import { FileText, Printer } from 'lucide-react'
import { useState } from 'react'
import { usePartOn } from '../admin/Part.jsx'
import { Card, PageHeader, secondaryButton } from '../components/ui.jsx'
import { useCheatSheets } from '../data/localized.js'
import { useI18n } from '../i18n/I18nProvider.jsx'

export default function CheatSheetsPage() {
  const { t } = useI18n()
  const partOn = usePartOn()
  const CHEAT_SHEETS = useCheatSheets()
  const sheets = CHEAT_SHEETS.filter((item) => partOn(`cheatsheets.${item.id}`))
  const [sheetId, setSheetId] = useState(CHEAT_SHEETS[0].id)
  const sheet = sheets.find((item) => item.id === sheetId) ?? sheets[0]

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="print:hidden">
        <PageHeader icon={FileText} title={t('nav.cheatsheets')} intro={t('cheatsheets.intro')} />
      </div>

      <div className="flex flex-wrap gap-2 print:hidden" role="tablist" aria-label={t('nav.cheatsheets')}>
        {sheets.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === sheet?.id}
            onClick={() => setSheetId(item.id)}
            className={`rounded-full border-2 px-3 py-1.5 text-sm font-bold ${item.id === sheet?.id ? 'border-brand bg-brand text-white' : 'border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800'}`}
          >
            {item.title}
          </button>
        ))}
      </div>

      {sheet && (
      <Card className="p-5 print:border-0 print:p-0" as="article">
        <div className="flex items-start justify-between gap-3">
          <h2 className="font-display text-2xl font-black">{sheet.title}</h2>
          <button type="button" onClick={() => window.print()} className={`${secondaryButton} shrink-0 print:hidden`}>
            <Printer className="h-4 w-4" aria-hidden="true" /> {t('cheatsheets.print')}
          </button>
        </div>
        {sheet.sections.map((section) => (
          <section key={section.title} className="mt-5 break-inside-avoid">
            <h3 className="font-display text-sm font-black uppercase tracking-wider text-brand-dark dark:text-brand">{section.title}</h3>
            <dl className="mt-2 divide-y divide-slate-200 dark:divide-slate-700">
              {section.rows.map(([term, meaning]) => (
                <div key={term} className="grid gap-1 py-2 sm:grid-cols-[13rem_1fr] sm:gap-4">
                  <dt className="font-mono text-sm font-bold">{term}</dt>
                  <dd className="text-sm text-slate-700 dark:text-slate-300">{meaning}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
        <p className="mt-6 text-xs text-slate-500">{t('cheatsheets.footer')}</p>
      </Card>
      )}
    </div>
  )
}
