// One lesson on the circuit board, drawn as a computer chip.
// It is a real button: it works with Tab and Enter, and a locked chip can't be
// chosen. Its look follows the step's state (done, current, open, locked).
import { Check, FlaskConical, Lock, Terminal, Trophy } from 'lucide-react'
import { useI18n } from '../i18n/I18nProvider.jsx'

const TYPE_ICONS = { lesson: Terminal, lab: FlaskConical, checkpoint: Trophy }

export default function ChipNode({ step, index, unitId, selected, onSelect }) {
  const { t } = useI18n()
  const locked = step.status === 'locked'
  const Icon = step.status === 'done' ? Check : locked ? Lock : (TYPE_ICONS[step.type] ?? Terminal)
  const title = t(`learn.units.${unitId}.lessons.${step.id}`)
  const tag = step.status === 'done' ? t('learn.circuit.passed') : locked ? t('learn.circuit.locked') : t('learn.circuit.start')

  return (
    <button
      type="button"
      disabled={locked}
      data-state={step.status}
      aria-current={step.status === 'current' ? 'step' : undefined}
      aria-pressed={selected}
      aria-label={`${title}: ${tag}`}
      onClick={() => onSelect(step)}
      // Keyboard users: bring the focused chip into view.
      onFocus={(event) => event.currentTarget.matches(':focus-visible') && event.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest' })}
      style={{ left: step.x, top: step.y }}
      className="group absolute z-10 h-[108px] w-[204px] -translate-x-1/2 -translate-y-1/2 cursor-pointer text-left disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
    >
      <svg viewBox="0 0 204 108" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
        {/* A solid base, so the circuit lines behind the chip never show through */}
        <polygon points="14,1 203,1 203,93 189,107 1,107 1,15" className="fill-white dark:fill-card-dark" />
        <polygon
          points="14,1 203,1 203,93 189,107 1,107 1,15"
          className={`fill-transparent transition-colors [stroke-width:1.8] ${
            selected ? 'stroke-brand-dark! [stroke-width:2.8]! dark:stroke-brand!' : 'stroke-slate-300 dark:stroke-slate-600'
          } group-data-[state=current]:fill-brand/15 group-data-[state=done]:stroke-brand group-data-[state=current]:stroke-brand group-data-[state=open]:stroke-brand/60 group-data-[state=locked]:fill-slate-100 group-data-[state=locked]:stroke-slate-200 dark:group-data-[state=locked]:fill-midnight dark:group-data-[state=locked]:stroke-slate-800`}
        />
      </svg>
      <span className="relative flex h-full flex-col justify-between px-4 py-3 group-data-[state=locked]:text-slate-400 dark:group-data-[state=locked]:text-slate-500">
        <span className="flex items-center justify-between font-mono text-[11px] font-bold text-slate-500 group-data-[state=current]:text-brand-dark group-data-[state=done]:text-brand-dark dark:text-slate-400 dark:group-data-[state=current]:text-brand dark:group-data-[state=done]:text-brand">
          <span>0x{String(index + 1).padStart(2, '0')}</span>
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
        <span className="line-clamp-2 font-display text-[13px] font-extrabold leading-snug">{title}</span>
        <span className="self-start rounded-md font-mono text-[10.5px] font-bold uppercase text-slate-500 group-data-[state=current]:bg-brand-dark group-data-[state=current]:px-2 group-data-[state=current]:py-0.5 group-data-[state=current]:text-white group-data-[state=done]:text-brand-dark dark:text-slate-400 dark:group-data-[state=current]:bg-brand dark:group-data-[state=current]:text-midnight dark:group-data-[state=done]:text-brand">
          {tag}
        </span>
      </span>
    </button>
  )
}
