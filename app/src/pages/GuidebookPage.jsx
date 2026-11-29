// /guidebook/:unitId  the key ideas (teaching cards) of every lesson in a unit.
import { ArrowLeft, BookOpen } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router'
import { Card, PageHeader } from '../components/ui.jsx'
import { infoCards } from '../content/index.js'
import { findUnit } from '../data/units.js'
import { useI18n } from '../i18n/I18nProvider.jsx'

export default function GuidebookPage() {
  const { unitId } = useParams()
  const { t, language } = useI18n()
  const found = findUnit(unitId)
  if (!found) return <Navigate to="/learn" replace />

  // Only steps that have teaching cards (the firewall lab has none).
  const steps = found.unit.steps
    .map((step) => ({ ...step, cards: infoCards(language, unitId, step.id) }))
    .filter((step) => step.cards.length > 0)

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link to="/learn" className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-dark hover:underline dark:text-brand">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t('guidebook.back')}
      </Link>
      <PageHeader
        icon={BookOpen}
        title={t('guidebook.title', { unit: t(`learn.units.${unitId}.title`) })}
        intro={t('guidebook.intro')}
      />
      {steps.map((step, index) => (
        <Card key={step.id} className="p-5">
          <h2 className="font-display text-lg font-black">
            {index + 1}. {t(`learn.units.${unitId}.lessons.${step.id}`)}
          </h2>
          <div className="mt-3 space-y-3">
            {step.cards.map((card) => (
              <div key={card.title}>
                <h3 className="font-bold text-brand-dark dark:text-brand">{card.title}</h3>
                <p className="mt-0.5 leading-relaxed text-slate-700 dark:text-slate-300">{card.text}</p>
              </div>
            ))}
          </div>
        </Card>
      ))}
    </div>
  )
}
