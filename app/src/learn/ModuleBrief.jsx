// The card under the board: the chosen step, its XP and a button to open it.
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { STEP_XP } from '../data/units.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { REPLAY_XP } from '../progress.jsx'
import { primaryButton } from '../components/ui.jsx'

export default function ModuleBrief({ unit, step, index }) {
  const { t } = useI18n()
  const locked = step.status === 'locked'
  const xp = step.status === 'done' ? REPLAY_XP : STEP_XP[step.type]
  const pad = (n) => String(n).padStart(2, '0')

  return (
    <section className="flex flex-col justify-between gap-4 rounded-2xl border-[1.5px] border-line bg-card px-5 py-[18px]" aria-live="polite">
      <div>
        <p className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs font-bold">
          <span className="rounded-md border border-brand-border bg-brand-soft px-2 py-0.5 text-brand-ink">
            {t('learn.circuit.node', { n: pad(index + 1) })}
          </span>
          <span className="text-xpbox-tx">{t('learn.xpReward', { n: xp })}</span>
        </p>
        <h3 className="mt-2 text-[17px] font-extrabold">{t(`learn.units.${unit.id}.lessons.${step.id}`)}</h3>
        <p className="mt-1 text-[13.5px] leading-relaxed text-muted">{t(`learn.units.${unit.id}.description`)}</p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
        <span className="font-mono text-xs font-semibold text-muted">
          {t('learn.unitLabel', { n: unit.number })} • {t(`learn.circuit.type.${step.type}`)}
        </span>
        {locked ? (
          <p className="text-sm font-semibold text-muted">{t('learn.lockedHint')}</p>
        ) : (
          <Link
            to={`/lesson/${unit.id}/${step.id}`}
            className={primaryButton}
          >
            {step.status === 'done' ? t('learn.review') : t('learn.start')}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </div>
    </section>
  )
}
