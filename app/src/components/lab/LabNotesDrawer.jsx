// Collapsible In-Lab Scratchpad Notes drawer synced directly to localStorage['portfolio-v1']
// so learners can jot down IPs, commands, and findings while working in any lab
// and immediately see them in PortfolioPage for Markdown/PDF export.
import { Check, NotebookPen, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useI18n } from '../../i18n/I18nProvider.jsx'

const STORAGE_KEY = 'portfolio-v1'
const FIELDS = ['goal', 'did', 'found', 'defend']

function loadAll() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {}
  } catch {
    return {}
  }
}

export default function LabNotesDrawer({ labId }) {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const [entry, setEntry] = useState(() => loadAll()[labId] ?? {})
  const [savedPing, setSavedPing] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  function updateField(field, value) {
    const nextEntry = { ...entry, [field]: value, updated: new Date().toISOString() }
    setEntry(nextEntry)
    try {
      const all = loadAll()
      all[labId] = nextEntry
      localStorage.setItem(STORAGE_KEY, JSON.stringify(all))
      setSavedPing(true)
    } catch {
      // Ignore storage quota errors
    }
  }

  const hasNotes = FIELDS.some((f) => entry[f]?.trim())

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 rounded-full border-[1.5px] border-brand bg-card px-4 py-2.5 text-sm font-bold text-brand-ink shadow-lg transition hover:bg-brand-soft print:hidden"
        aria-label={t('labNotes.button')}
      >
        <NotebookPen className="h-4 w-4" aria-hidden="true" />
        <span>{t('labNotes.button')}</span>
        {hasNotes && <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />}
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 print:hidden" onClick={() => setOpen(false)}>
          <aside
            role="dialog"
            aria-modal="true"
            aria-label={t('labNotes.title')}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col border-l-[1.5px] border-line bg-card shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <h2 className="flex items-center gap-2 font-display text-lg font-extrabold">
                  <NotebookPen className="h-5 w-5 text-brand-ink" aria-hidden="true" />
                  {t('labNotes.title')}
                </h2>
                {savedPing && (
                  <p className="mt-0.5 flex items-center gap-1 text-xs font-bold text-success-dark dark:text-success">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" /> {t('labNotes.saved')}
                  </p>
                )}
              </div>
              <button type="button" onClick={() => setOpen(false)} className="rounded-lg p-1.5 text-muted hover:bg-soft hover:text-ink" aria-label={t('lesson.close')}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              <p className="text-xs text-muted">{t('labNotes.intro')}</p>
              {FIELDS.map((field) => (
                <label key={field} className="block text-sm font-bold">
                  {t(`portfolio.fields.${field}`)}
                  <textarea
                    value={entry[field] ?? ''}
                    onChange={(e) => updateField(field, e.target.value)}
                    rows={3}
                    placeholder={t(`portfolio.hints.${field}`)}
                    className="mt-1 w-full rounded-xl border-[1.5px] border-line-strong bg-page p-2.5 text-sm font-normal text-ink outline-none focus:border-brand"
                  />
                </label>
              ))}
            </div>

            <div className="flex items-center justify-between border-t border-line px-5 py-3">
              <span className="text-xs text-muted">{t('portfolio.private')}</span>
              <Link to="/portfolio" onClick={() => setOpen(false)} className="text-sm font-bold text-brand-ink hover:underline">
                {t('labNotes.openPortfolio')} →
              </Link>
            </div>
          </aside>
        </div>
      )}
    </>
  )
}
