// The card under the board: the chosen step, its XP and a button to open it.
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { STEP_XP } from '../data/units.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { REPLAY_XP } from '../progress.jsx'

export default function ModuleBrief({ unit, step, index }) {
  const { t } = useI18n()
  const locked = step.status === 'locked'
  const xp = step.status === 'done' ? REPLAY_XP : STEP_XP[step.type]
  const pad = (n) => String(n).padStart(2, '0')

  return (
    <section className="flex flex-col justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-card-dark" aria-live="polite">
      <div>
        <p className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs font-bold">
          <span className="rounded-md border border-brand/40 bg-brand/15 px-2 py-0.5 text-brand-dark dark:text-brand">
            {t('learn.circuit.node', { n: pad(index + 1) })}
          </span>
          <span className="text-xp-dark dark:text-xp">{t('learn.xpReward', { n: xp })}</span>
        </p>
        <h3 className="mt-2 font-display text-xl font-black">{t(`learn.units.${unit.id}.lessons.${step.id}`)}</h3>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{t(`learn.units.${unit.id}.description`)}</p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-3 dark:border-slate-700">
        <span className="font-mono text-xs font-bold uppercase text-slate-500 dark:text-slate-400">
          {t('learn.unitLabel', { n: unit.number })} • {t(`learn.circuit.type.${step.type}`)}
        </span>
        {locked ? (
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">{t('learn.lockedHint')}</p>
        ) : (
          <Link
            to={`/lesson/${unit.id}/${step.id}`}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-dark px-4 py-2.5 font-display text-sm font-extrabold text-white transition hover:bg-brand dark:bg-brand dark:text-midnight dark:hover:bg-brand/85"
          >
            {step.status === 'done' ? t('learn.review') : t('learn.start')}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </div>
    </section>
  )
}
