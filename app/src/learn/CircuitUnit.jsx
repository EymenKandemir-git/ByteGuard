// One unit in the circuit view: its title (with the guidebook and test-out
// links the path view also has), the board, the chosen step and a Byte tip.
import { BookOpen, FastForward } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { withStatus } from '../data/units.js'
import { themeOf } from '../data/unitThemes.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { useProgress } from '../progress.jsx'
import ByteTip from './ByteTip.jsx'
import CircuitTrack from './CircuitTrack.jsx'
import ModuleBrief from './ModuleBrief.jsx'

const linkClass =
  'flex items-center gap-1.5 rounded-[10px] border-[1.5px] border-line-strong bg-card px-3 py-2 text-xs font-bold text-ink hover:border-muted hover:bg-hover'

export default function CircuitUnit({ unit }) {
  const { t } = useI18n()
  const navigate = useNavigate()
  const { completed, unlockAll } = useProgress()
  const steps = useMemo(() => withStatus(unit, completed, unlockAll), [unit, completed, unlockAll])
  const [selectedId, setSelectedId] = useState(null)
  const fallback = steps.find((s) => s.status === 'current') ?? steps.find((s) => s.status !== 'done') ?? steps[steps.length - 1]
  const selected = steps.find((s) => s.id === selectedId) ?? fallback
  const unitLocked = steps.every((s) => s.status === 'locked')
  const doneCount = steps.filter((s) => s.status === 'done').length
  const theme = themeOf(unit.id)
  const UnitIcon = theme.icon

  return (
    <section aria-labelledby={`unit-${unit.id}`} className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-[1.5px] ${unitLocked ? 'border-line bg-[var(--chip-locked)] text-locked' : 'border-brand-border bg-brand-soft text-brand-ink'}`}
            aria-hidden="true"
          >
            <UnitIcon className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <p className="font-mono text-xs font-semibold text-muted">
              {t(`learn.stages.${unit.stage}`)} • {t('learn.unitProgress', { done: doneCount, total: steps.length })}
            </p>
            <h2 id={`unit-${unit.id}`} className="text-lg font-extrabold tracking-tight sm:text-xl">
              {t('learn.unitLabel', { n: unit.number })}: {t(`learn.units.${unit.id}.title`)}
            </h2>
          </div>
        </div>
        <div className="flex gap-2">
          <Link to={`/guidebook/${unit.id}`} className={linkClass}>
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            {t('learn.guidebook')}
          </Link>
          {unitLocked && (
            <Link to={`/testout/${unit.id}`} className={linkClass} title={t('learn.testOutHint')}>
              <FastForward className="h-4 w-4" aria-hidden="true" />
              {t('learn.testOut')}
            </Link>
          )}
        </div>
      </div>
      <CircuitTrack
        unitId={unit.id}
        steps={steps}
        selectedId={selected.id}
        onSelect={(s) => setSelectedId(s.id)}
        onStart={(s) => navigate(`/lesson/${unit.id}/${s.id}`)}
      />
      <div className="grid gap-4 xl:grid-cols-[1.45fr_1fr]">
        <ModuleBrief unit={unit} step={selected} index={steps.indexOf(selected)} />
        <ByteTip start={unit.number - 1} />
      </div>
    </section>
  )
}
