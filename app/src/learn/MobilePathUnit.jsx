// Phone-only (< 640px) winding S-curve unit view matching the mobile ByteGuard design:
// - Sticky 3D matte unit header card (colored when unlocked, matte slate when locked)
// - Vertical sinusoidal S-curve of 3D matte circular nodes
// - Floating "START" tooltip + halo ring + Byte mascot beside the active node
// - Subtle thematic background watermarks (using each unit's icon from unitThemes.js)
// Preserves all existing progress/status/routing logic via withStatus() and /lesson/:unit/:step.
import { BookOpen, Check, FastForward, Lock, Star, Terminal, Trophy } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { Part } from '../admin/Part.jsx'
import Mascot from '../components/Mascot.jsx'
import { withStatus } from '../data/units.js'
import { themeOf } from '../data/unitThemes.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { useProgress } from '../progress.jsx'

// Smooth sinusoidal horizontal offsets (px) creating the winding S-curve path.
const WAVE_X = [0, -46, -72, -46, 0, 46, 72, 46]

function StepIcon({ type, status }) {
  if (status === 'locked') return <Lock className="h-7 w-7 stroke-[2.2]" aria-hidden="true" />
  if (status === 'done') return <Check className="h-7 w-7 stroke-[2.75]" aria-hidden="true" />
  if (type === 'lab') return <Terminal className="h-7 w-7 stroke-[2.2]" aria-hidden="true" />
  if (type === 'checkpoint') return <Trophy className="h-7 w-7 stroke-[2.2]" aria-hidden="true" />
  return <Star className="h-7 w-7 stroke-[2.2]" aria-hidden="true" />
}

export default function MobilePathUnit({ unit }) {
  const { t } = useI18n()
  const { completed, unlockAll } = useProgress()
  const steps = useMemo(() => withStatus(unit, completed, unlockAll), [unit, completed, unlockAll])
  const [lockedTipId, setLockedTipId] = useState(null)

  const unitLocked = steps.every((s) => s.status === 'locked')
  const doneCount = steps.filter((s) => s.status === 'done').length
  const theme = themeOf(unit.id)
  const UnitIcon = theme.icon

  return (
    <section aria-labelledby={`m-unit-${unit.id}`} className="relative pb-6">
      {/* Sticky 3D Matte Unit Banner Card */}
      <div
        className={`sticky top-[62px] z-20 flex items-center justify-between gap-3 rounded-[22px] border-b-[5px] px-4 py-3.5 text-white shadow-[0_8px_20px_rgba(15,23,42,0.12)] ${
          unitLocked
            ? 'border-slate-700 bg-slate-500/95 dark:border-slate-900 dark:bg-slate-700'
            : `bg-linear-to-r ${theme.gradient} ${theme.dark}`
        }`}
      >
        <div className="min-w-0 flex-1">
          <p className="truncate text-[11px] font-extrabold uppercase tracking-wider text-white/85">
            {t(`learn.stages.${unit.stage}`)} • {t('learn.unitLabel', { n: unit.number })}
          </p>
          <h2 id={`m-unit-${unit.id}`} className="mt-0.5 font-display text-[20px] font-extrabold leading-tight tracking-tight text-white">
            {t('learn.unitLabel', { n: unit.number })} : {t(`learn.units.${unit.id}.title`)}
          </h2>
          <p className="mt-1.5 text-xs font-bold text-white/90">
            {t('learn.unitProgress', { done: doneCount, total: steps.length })}
          </p>
        </div>

        <div className="flex shrink-0 flex-col gap-2">
          <Link
            to={`/guidebook/${unit.id}`}
            aria-label={`${t('learn.guidebook')}: ${t(`learn.units.${unit.id}.title`)}`}
            title={t('learn.guidebook')}
            className="grid h-10 w-11 place-items-center rounded-xl border-b-[3px] border-black/15 bg-white/20 text-white backdrop-blur-xs transition active:translate-y-0.5 active:border-b-0"
          >
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </Link>
          {unitLocked && (
            <Link
              to={`/testout/${unit.id}`}
              aria-label={`${t('learn.testOut')}: ${t(`learn.units.${unit.id}.title`)}`}
              title={t('learn.testOutHint')}
              className="grid h-10 w-11 place-items-center rounded-xl border-b-[3px] border-black/15 bg-white/20 text-white backdrop-blur-xs transition active:translate-y-0.5 active:border-b-0"
            >
              <FastForward className="h-5 w-5" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>

      {/* Winding Vertical S-Curve Path with Subtle Background Watermarks */}
      <div className="relative mx-auto mt-6 flex max-w-[360px] flex-col items-center gap-6 px-4 py-2">
        {/* Top-right subtle thematic watermark */}
        <UnitIcon
          className="pointer-events-none absolute right-2 top-16 h-24 w-24 rotate-12 stroke-[1.5] text-brand/12 select-none dark:text-brand/15"
          aria-hidden="true"
        />
        {/* Bottom-left subtle thematic watermark on longer units */}
        {steps.length >= 5 && (
          <UnitIcon
            className="pointer-events-none absolute bottom-20 left-2 h-24 w-24 -rotate-12 stroke-[1.5] text-brand/12 select-none dark:text-brand/15"
            aria-hidden="true"
          />
        )}

        {steps.map((step, idx) => {
          const offsetX = WAVE_X[idx % WAVE_X.length]
          const isCurrent = step.status === 'current'
          const isDone = step.status === 'done'
          const isLocked = step.status === 'locked'
          const title = t(`learn.units.${unit.id}.lessons.${step.id}`)
          const to = `/lesson/${unit.id}/${step.id}`

          return (
            <div
              key={step.id}
              className="relative z-10 flex flex-col items-center"
              style={{ transform: `translateX(${offsetX}px)` }}
            >
              {/* Floating START / BAŞLA tooltip above the active node */}
              {isCurrent && (
                <Link to={to} className="relative mb-2.5 animate-bounce [animation-duration:2.6s]">
                  <span className="inline-block rounded-xl border border-line bg-card px-4 py-1.5 font-display text-xs font-extrabold uppercase tracking-wider text-brand-ink shadow-[0_4px_12px_rgba(15,23,42,0.12)]">
                    {t('learn.start')}
                  </span>
                  <span
                    className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b border-r border-line bg-card"
                    aria-hidden="true"
                  />
                </Link>
              )}

              <div className="relative flex items-center justify-center">
                {isLocked ? (
                  <button
                    type="button"
                    onClick={() => setLockedTipId((cur) => (cur === step.id ? null : step.id))}
                    aria-label={`${title} (${t('learn.status.locked')})`}
                    className="grid h-[68px] w-[68px] place-items-center rounded-full border-b-[5px] border-slate-300 bg-slate-200/95 text-slate-500 shadow-[0_6px_14px_rgba(15,23,42,0.08)] transition active:translate-y-0.5 active:border-b-2 dark:border-slate-900 dark:bg-slate-800 dark:text-slate-400"
                  >
                    <StepIcon type={step.type} status="locked" />
                  </button>
                ) : isCurrent ? (
                  <Link
                    to={to}
                    aria-label={`${t('learn.start')}: ${title}`}
                    className="grid place-items-center rounded-full border-[5px] border-slate-200/90 bg-page p-1.5 shadow-xs dark:border-slate-700/80"
                  >
                    <span
                      className={`grid h-[66px] w-[66px] place-items-center rounded-full border-b-[5px] ${theme.solid} ${theme.dark} text-white shadow-[0_6px_16px_rgba(19,122,111,0.3)] transition active:translate-y-1 active:border-b-0`}
                    >
                      <StepIcon type={step.type} status="current" />
                    </span>
                  </Link>
                ) : (
                  <Link
                    to={to}
                    aria-label={`${title} (${isDone ? t('learn.status.done') : t('learn.status.open')})`}
                    className={`grid h-[68px] w-[68px] place-items-center rounded-full border-b-[5px] transition active:translate-y-1 active:border-b-0 ${
                      isDone
                        ? `${theme.solid} ${theme.dark} text-white shadow-[0_6px_14px_rgba(15,23,42,0.14)]`
                        : 'border-brand-border bg-brand-soft text-brand-ink shadow-[0_6px_14px_rgba(15,23,42,0.1)]'
                    }`}
                  >
                    <StepIcon type={step.type} status={step.status} />
                  </Link>
                )}

                {/* Floating Byte mascot beside the active node */}
                {isCurrent && (
                  <Part id="learn.pathMascot">
                    <div
                      className={`pointer-events-none absolute top-1/2 -translate-y-1/2 ${offsetX > 20 ? '-left-[74px]' : '-right-[74px]'}`}
                      aria-hidden="true"
                    >
                      <Mascot className="h-14 w-14 drop-shadow-sm" mood="happy" />
                    </div>
                  </Part>
                )}
              </div>

              {/* Bold lesson label underneath the active node (and subtle label for completed/open) */}
              {isCurrent && (
                <Link
                  to={to}
                  className="mt-2.5 max-w-[230px] text-center font-display text-sm font-extrabold leading-snug text-brand-ink"
                >
                  {title}
                </Link>
              )}

              {/* Brief inline hint when tapping a locked node */}
              {isLocked && lockedTipId === step.id && (
                <p
                  role="status"
                  className="mt-2 max-w-[220px] rounded-xl border border-line bg-card px-3 py-1.5 text-center text-xs font-semibold text-muted shadow-md"
                >
                  {t('learn.lockedHint')}
                </p>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
