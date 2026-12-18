// One lesson on the circuit board, drawn as a computer chip.
// It is a real button: it works with Tab and Enter, and a locked chip can't be
// chosen. Its look follows the step's state (done, current, open, locked).
import { Check, FlaskConical, Lock, Terminal, Trophy } from 'lucide-react'
import { useI18n } from '../i18n/I18nProvider.jsx'

const TYPE_ICONS = { lesson: Terminal, lab: FlaskConical, checkpoint: Trophy }

export default function ChipNode({ step, index, unitId, selected, onSelect, onStart }) {
  const { t } = useI18n()
  const locked = step.status === 'locked'
  const canStart = !locked && step.status !== 'done'
  const Icon = step.status === 'done' ? Check : locked ? Lock : (TYPE_ICONS[step.type] ?? Terminal)
  const title = t(`learn.units.${unitId}.lessons.${step.id}`)
  const tag = step.status === 'done' ? t('learn.circuit.passed') : locked ? t('learn.circuit.locked') : t('learn.circuit.start')
  const scrollOnFocus = (event) =>
    event.currentTarget.matches(':focus-visible') && event.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest' })

  return (
    <div
      data-state={step.status}
      style={{ left: step.x, top: step.y }}
      className="group absolute z-10 h-[108px] w-[204px] -translate-x-1/2 -translate-y-1/2"
    >
      <svg viewBox="0 0 204 108" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
        {/* A solid base, so the circuit lines behind the chip never show through */}
        <polygon points="14,1 203,1 203,93 189,107 1,107 1,15" className="fill-card" />
        <polygon
          points="14,1 203,1 203,93 189,107 1,107 1,15"
          className={`fill-transparent transition-colors [stroke-width:1.8] ${
            selected ? 'stroke-brand! [stroke-width:2.8]!' : 'stroke-line-strong'
          } group-data-[state=current]:fill-brand-soft group-data-[state=done]:stroke-brand group-data-[state=current]:stroke-brand group-data-[state=open]:stroke-brand-border group-data-[state=locked]:fill-[var(--chip-locked)] group-data-[state=locked]:stroke-line`}
        />
      </svg>
      <button
        type="button"
        disabled={locked}
        aria-current={step.status === 'current' ? 'step' : undefined}
        aria-pressed={selected}
        aria-label={`${title}: ${tag}`}
        onClick={() => onSelect(step)}
        // Keyboard users: bring the focused chip into view.
        onFocus={scrollOnFocus}
        className="absolute inset-0 h-full w-full cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
      />
      <span className="pointer-events-none relative flex h-full flex-col justify-between px-4 py-3 text-left group-data-[state=locked]:text-locked">
        <span className="flex items-center justify-between font-mono text-[11px] font-bold text-muted group-data-[state=current]:text-brand-ink group-data-[state=done]:text-brand-ink group-data-[state=locked]:text-locked">
          <span>0x{String(index + 1).padStart(2, '0')}</span>
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
        <span className="line-clamp-2 text-[13px] font-bold leading-snug">{title}</span>
        {canStart && onStart ? (
          <button
            type="button"
            aria-label={`${t('learn.start')}: ${title}`}
            onClick={(event) => {
              event.stopPropagation()
              onStart(step)
            }}
            onFocus={scrollOnFocus}
            className="pointer-events-auto relative z-10 self-start cursor-pointer rounded-md font-mono text-[10.5px] font-bold transition hover:brightness-110 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand group-data-[state=current]:bg-brand group-data-[state=current]:px-2 group-data-[state=current]:py-0.5 group-data-[state=current]:text-on-brand group-data-[state=open]:text-muted group-data-[state=open]:hover:text-brand-ink"
          >
            {tag}
          </button>
        ) : (
          <span className="self-start rounded-md font-mono text-[10.5px] font-bold text-locked group-data-[state=done]:text-brand-ink">
            {tag}
          </span>
        )}
      </span>
    </div>
  )
}
