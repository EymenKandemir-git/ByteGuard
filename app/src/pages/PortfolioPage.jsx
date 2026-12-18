// /portfolio  lab write-ups (blueprint #63: portfolio and lab write-ups,
// private by default). For every finished lab the learner can write what the
// goal was, what they did, what they found and how to defend. Saved in this
// browser only; it can be exported as a Markdown file or printed.
import { Download, FlaskConical, NotebookPen, Printer } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { Card, PageHeader, primaryButton, secondaryButton } from '../components/ui.jsx'
import { EXTRA_LABS } from '../data/extras.js'
import { allSteps, stepKey } from '../data/units.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { useProgress } from '../progress.jsx'

const STORAGE_KEY = 'portfolio-v1'
const FIELDS = ['goal', 'did', 'found', 'defend']

function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {}
  } catch {
    return {}
  }
}

export default function PortfolioPage() {
  const { t } = useI18n()
  const { completed, extras = [] } = useProgress()
  const [notes, setNotes] = useState(load)
  const [openId, setOpenId] = useState(null)

  // Every lab the learner has finished (or jotted scratchpad notes in), plus Sandbox notes.
  const hasAny = (id) => FIELDS.some((field) => notes[id]?.[field]?.trim())
  const labs = [
    ...allSteps('lab')
      .filter(({ unit, step }) => {
        const id = stepKey(unit.id, step.id)
        return completed.includes(id) || hasAny(id)
      })
      .map(({ unit, step }) => ({ id: stepKey(unit.id, step.id), title: t(`learn.units.${unit.id}.lessons.${step.id}`) })),
    ...EXTRA_LABS.filter(({ id }) => extras.includes(`lab/${id}`) || hasAny(`extra/${id}`)).map(({ id }) => ({ id: `extra/${id}`, title: t(`extraLabs.${id}.title`) })),
    ...(hasAny('sandbox') ? [{ id: 'sandbox', title: t('labNotes.sandboxTitle') }] : []),
  ]

  function save(id, changes) {
    const next = { ...notes, [id]: { ...notes[id], ...changes, updated: new Date().toISOString() } }
    setNotes(next)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  }

  // One Markdown file with every write-up.
  function exportAll() {
    const parts = labs
      .filter((lab) => hasAny(lab.id))
      .map((lab) => [`## ${lab.title}`, ...FIELDS.map((field) => `**${t(`portfolio.fields.${field}`)}**\n\n${notes[lab.id][field] ?? ''}`)].join('\n\n'))
    const blob = new Blob([`# ${t('portfolio.fileTitle')}\n\n${parts.join('\n\n---\n\n')}\n`], { type: 'text/markdown' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = 'lab-write-ups.md'
    link.click()
    URL.revokeObjectURL(link.href)
  }

  const written = labs.filter((lab) => FIELDS.some((field) => notes[lab.id]?.[field]?.trim())).length

  return (
    <div className="page-grid">
      <div className="span-all print:hidden">
        <PageHeader icon={NotebookPen} title={t('nav.portfolio')} intro={t('portfolio.intro')} />
      </div>
      {labs.length === 0 ? (
        <Card className="span-all p-5 text-center">
          <FlaskConical className="mx-auto h-10 w-10 text-lab" aria-hidden="true" />
          <p className="mt-2 text-muted">{t('portfolio.empty')}</p>
          <Link to="/labs" className={`${primaryButton} mt-4`}>{t('nav.labs')}</Link>
        </Card>
      ) : (
        <>
          <div className="span-all flex flex-wrap items-center gap-3 print:hidden">
            <span className="text-sm font-bold">{t('portfolio.count', { n: written, total: labs.length })}</span>
            <button type="button" className={secondaryButton} onClick={exportAll} disabled={written === 0}>
              <Download className="h-4 w-4" aria-hidden="true" /> {t('portfolio.export')}
            </button>
            <button type="button" className={secondaryButton} onClick={() => window.print()} disabled={written === 0}>
              <Printer className="h-4 w-4" aria-hidden="true" /> {t('cheatsheets.print')}
            </button>
          </div>
          {labs.map((lab) => {
            const note = notes[lab.id] ?? {}
            const open = openId === lab.id
            const hasText = FIELDS.some((field) => note[field]?.trim())
            return (
              <Card key={lab.id} className={`p-0 ${!hasText ? 'print:hidden' : ''}`}>
                <button type="button" onClick={() => setOpenId(open ? null : lab.id)} aria-expanded={open} className="flex w-full items-center gap-3 p-4 text-left print:hidden">
                  <FlaskConical className="h-6 w-6 shrink-0 text-lab" aria-hidden="true" />
                  <span className="flex-1 font-display font-extrabold">{lab.title}</span>
                  <span className={`text-xs font-bold ${hasText ? 'text-success-dark dark:text-success' : 'text-slate-500'}`}>{t(hasText ? 'portfolio.written' : 'portfolio.notYet')}</span>
                </button>
                <h2 className="hidden px-4 pt-4 font-display text-xl font-extrabold print:block">{lab.title}</h2>
                {(open || hasText) && (
                  <div className={`space-y-3 border-t border-slate-200 p-4 dark:border-line ${open ? '' : 'hidden print:block'}`}>
                    {FIELDS.map((field) => (
                      <label key={field} className="block text-sm font-bold">
                        {t(`portfolio.fields.${field}`)}
                        <textarea
                          defaultValue={note[field] ?? ''}
                          onBlur={(e) => e.target.value !== (note[field] ?? '') && save(lab.id, { [field]: e.target.value })}
                          rows={3}
                          placeholder={t(`portfolio.hints.${field}`)}
                          className="mt-1 w-full rounded-xl border-[1.5px] border-slate-300 bg-white p-2 text-sm font-normal dark:border-line-strong dark:bg-midnight print:border-0 print:p-0"
                        />
                      </label>
                    ))}
                    <p className="text-xs text-slate-500 print:hidden">{t('portfolio.private')}</p>
                  </div>
                )}
              </Card>
            )
          })}
        </>
      )}
    </div>
  )
}
