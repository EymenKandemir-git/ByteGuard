// /threat  "Threat of the Week": a short article and a quick check.
import { Check, Radar } from 'lucide-react'
import { Link } from 'react-router'
import { Card, PageHeader, primaryButton, secondaryButton } from '../components/ui.jsx'
import { infoCards } from '../content/index.js'
import { STEP_XP, THREAT_OF_THE_WEEK, stepKey } from '../data/units.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { REPLAY_XP, useProgress } from '../progress.jsx'

export default function ThreatPage() {
  const { t, language } = useI18n()
  const { completed } = useProgress()
  const { unitId, stepId } = THREAT_OF_THE_WEEK
  const [headline, ...cards] = infoCards(language, unitId, stepId)
  const done = completed.includes(stepKey(unitId, stepId))

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader icon={Radar} title={t('nav.threat')} />

      <Card className="overflow-hidden p-0">
        <div className="bg-linear-to-br from-alert to-xp px-5 py-5 text-white">
          <p className="text-xs font-bold uppercase tracking-widest opacity-90">{t('threat.label')}</p>
          <h2 className="mt-1 font-display text-2xl font-black">{headline.title}</h2>
        </div>
        <div className="space-y-4 p-5">
          <p className="leading-relaxed text-slate-700 dark:text-slate-300">{headline.text}</p>
          {cards.map((card) => (
            <div key={card.title}>
              <h3 className="font-display font-black">{card.title}</h3>
              <p className="mt-0.5 leading-relaxed text-slate-700 dark:text-slate-300">{card.text}</p>
            </div>
          ))}
        </div>
      </Card>

      <div className="flex flex-wrap items-center gap-3">
        <Link to={`/lesson/${unitId}/${stepId}`} className={done ? secondaryButton : primaryButton}>
          {t(done ? 'threat.again' : 'threat.start')} • {t('learn.xpReward', { n: done ? REPLAY_XP : STEP_XP.threat })}
        </Link>
        {done && (
          <span className="flex items-center gap-1 text-sm font-bold text-success-dark dark:text-success">
            <Check className="h-4 w-4" aria-hidden="true" /> {t('threat.done')}
          </span>
        )}
      </div>
    </div>
  )
}
