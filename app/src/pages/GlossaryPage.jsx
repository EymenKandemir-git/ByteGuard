// /glossary  every security word in plain language, with a search box.
import { BookA, Search } from 'lucide-react'
import { useState } from 'react'
import { Card, PageHeader } from '../components/ui.jsx'
import { useGlossary } from '../data/localized.js'
import { useI18n } from '../i18n/I18nProvider.jsx'

export default function GlossaryPage() {
  const { t, language } = useI18n()
  const GLOSSARY = useGlossary()
  const [query, setQuery] = useState('')
  const q = query.trim().toLocaleLowerCase(language)
  const entries = [...GLOSSARY]
    .sort((a, b) => a.term.localeCompare(b.term, language))
    .filter((entry) => !q || entry.term.toLocaleLowerCase(language).includes(q) || entry.text.toLocaleLowerCase(language).includes(q))

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader icon={BookA} title={t('nav.glossary')} intro={t('glossary.intro', { n: GLOSSARY.length })} />
      <label className="flex items-center gap-2 rounded-2xl border-2 border-slate-300 bg-white px-4 py-3 focus-within:border-brand dark:border-slate-600 dark:bg-card-dark">
        <Search className="h-5 w-5 text-slate-400" aria-hidden="true" />
        <span className="sr-only">{t('glossary.search')}</span>
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('glossary.search')} className="w-full bg-transparent outline-none" />
      </label>
      {entries.length === 0 && <p className="text-slate-500">{t('glossary.none')}</p>}
      <dl className="grid gap-3 sm:grid-cols-2">
        {entries.map((entry) => (
          <Card key={entry.id} as="div">
            <dt className="font-display font-black text-brand-dark dark:text-brand">{entry.term}</dt>
            <dd className="mt-1 text-sm text-slate-700 dark:text-slate-300">{entry.text}</dd>
          </Card>
        ))}
      </dl>
    </div>
  )
}
