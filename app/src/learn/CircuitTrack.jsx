// The circuit board for one unit: a toolbar, then the chips joined by lines.
// A line lights up (teal) once the step it starts from is done.
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useMemo } from 'react'
import { useI18n } from '../i18n/I18nProvider.jsx'
import ChipNode from './ChipNode.jsx'
import { BOARD_H, boardWidth, layoutNodes, tracePath } from './circuitLayout.js'
import { useDragScroll } from './useDragScroll.js'

export default function CircuitTrack({ unitId, steps, selectedId, onSelect, onStart }) {
  const { t } = useI18n()
  const { ref, bind, wasDragged } = useDragScroll()
  const nodes = useMemo(() => layoutNodes(steps), [steps])
  const currentIndex = nodes.findIndex((n) => n.status === 'current')
  const doneCount = nodes.filter((n) => n.status === 'done').length
  const activeIndex = currentIndex >= 0 ? currentIndex : Math.min(doneCount, nodes.length - 1)
  const width = boardWidth(nodes.length)
  const selected = nodes.find((n) => n.id === selectedId)

  // Show the current step in the middle when the unit first appears.
  useEffect(() => {
    const current = nodes[activeIndex]
    if (current && ref.current) ref.current.scrollLeft = Math.max(0, current.x - ref.current.clientWidth / 2)
  }, [unitId]) // eslint-disable-line react-hooks/exhaustive-deps

  const scrollBy = (dx) => ref.current?.scrollBy({ left: dx, behavior: 'smooth' })
  // A drag that ends on a chip must not open it.
  const select = (step) => {
    if (!wasDragged()) onSelect(step)
  }
  const start = (step) => {
    if (!wasDragged()) onStart?.(step)
  }
  const pad = (n) => String(n).padStart(2, '0')

  return (
    <section
      className="overflow-hidden rounded-2xl border-[1.5px] border-line bg-surface"
      aria-label={t('learn.circuit.boardLabel', { unit: t(`learn.units.${unitId}.title`) })}
    >
      <div className="flex items-center justify-between gap-3 border-b-[1.5px] border-line bg-card px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5 font-mono text-xs font-bold text-brand-ink">
          <span className="shrink-0 rounded-[7px] border-[1.5px] border-brand-border bg-brand-soft px-2.5 py-1">
            {t('learn.circuit.active', { n: pad(activeIndex + 1), total: pad(nodes.length) })}
          </span>
          {selected && <span className="hidden truncate sm:inline">{t(`learn.units.${unitId}.lessons.${selected.id}`)}</span>}
        </div>
        <div className="flex shrink-0 gap-1.5">
          <button
            type="button"
            onClick={() => scrollBy(-260)}
            aria-label={t('learn.circuit.scrollLeft')}
            title={t('learn.circuit.scrollLeft')}
            className="grid h-8 w-8 place-items-center rounded-[9px] border-[1.5px] border-line-strong bg-card text-ink hover:border-muted hover:bg-hover"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollBy(260)}
            aria-label={t('learn.circuit.scrollRight')}
            title={t('learn.circuit.scrollRight')}
            className="grid h-8 w-8 place-items-center rounded-[9px] border-[1.5px] border-line-strong bg-card text-ink hover:border-muted hover:bg-hover"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div ref={ref} {...bind} className="circuit-grid circuit-scroll cursor-grab select-none overflow-x-auto overflow-y-hidden active:cursor-grabbing">
        <div className="relative" style={{ width, height: BOARD_H }}>
          <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox={`0 0 ${width} ${BOARD_H}`} aria-hidden="true">
            {nodes.slice(0, -1).map((a, i) => {
              const { d, pads } = tracePath(a, nodes[i + 1])
              const lit = a.status === 'done'
              const stroke = lit ? 'stroke-brand' : 'stroke-line-strong'
              return (
                <g key={a.id}>
                  <path d={d} fill="none" strokeLinejoin="round" strokeWidth={lit ? 3.5 : 2.5} className={stroke} />
                  {pads.map(([cx, cy]) => (
                    <circle key={cx} cx={cx} cy={cy} r="4" strokeWidth="2" className={`fill-surface ${stroke}`} />
                  ))}
                </g>
              )
            })}
          </svg>
          {nodes.map((step, i) => (
            <ChipNode key={step.id} step={step} index={i} unitId={unitId} selected={step.id === selectedId} onSelect={select} onStart={start} />
          ))}
        </div>
      </div>
    </section>
  )
}
