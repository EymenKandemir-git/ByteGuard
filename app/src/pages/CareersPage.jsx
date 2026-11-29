// /careers  career roadmaps with a skill-gap check (blueprint #59 and #70).
// For each role: what the job is, which units and labs build its skills, how
// far the learner is ("readiness"), and the next thing to learn.
import { Check, ChevronDown, Cloud, Code2, Fingerprint, FlaskConical, GraduationCap, Map as MapIcon, MonitorSmartphone, Scale, Swords } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { usePartOn } from '../admin/Part.jsx'
import { Card, PageHeader, ProgressBar, primaryButton } from '../components/ui.jsx'
import { CAREERS } from '../data/careers.js'
import { findUnit, stepKey } from '../data/units.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { useProgress } from '../progress.jsx'

const ICONS = { MonitorSmartphone, Swords, Cloud, Code2, Scale, Fingerprint }

// Share (0..1) of a unit's steps that are finished.
function unitShare(unitId, completed) {
  const { unit } = findUnit(unitId)
  return unit.steps.filter((step) => completed.includes(stepKey(unitId, step.id))).length / unit.steps.length
}

// Readiness for a role: the average of its units and labs (labs count as 0 or 1).
function readiness(career, completed, extras) {
  const parts = [...career.units.map((unitId) => unitShare(unitId, completed)), ...career.labs.map((id) => (extras.includes(`lab/${id}`) ? 1 : 0))]
  return Math.round((parts.reduce((a, b) => a + b, 0) / parts.length) * 100)
}

function Role({ career, open, onToggle }) {
  const { t } = useI18n()
  const { completed, extras = [], skills } = useProgress()
  const Icon = ICONS[career.icon] ?? GraduationCap
  const percent = readiness(career, completed, extras)
  const missingUnit = career.units.find((unitId) => unitShare(unitId, completed) < 1)
  const missingLab = career.labs.find((id) => !extras.includes(`lab/${id}`))

  return (
    <Card className="p-0">
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-center gap-4 p-4 text-left">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand/15 text-brand-dark dark:text-brand">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-lg font-black">{career.title}</span>
          <span className="mt-1 block">
            <ProgressBar percent={percent} colorClass="bg-linear-to-r from-brand to-success" label={t('careers.readiness', { n: percent })} />
          </span>
          <span className="mt-1 block text-xs font-bold text-slate-500 dark:text-slate-400">{t('careers.readiness', { n: percent })}</span>
        </span>
        <ChevronDown className={`h-5 w-5 shrink-0 transition ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>

      {open && (
        <div className="space-y-4 border-t border-slate-200 p-4 dark:border-slate-700">
          <p>{career.text}</p>
          <div>
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">{t('careers.dayToDay')}</h3>
            <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm">
              {career.day.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>

          {/* The skill gap: each unit and lab with its status */}
          <div>
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">{t('careers.skills')}</h3>
            <ul className="mt-2 space-y-2">
              {career.units.map((unitId) => {
                const share = unitShare(unitId, completed)
                const skill = skills[unitId]
                return (
                  <li key={unitId} className="flex items-center gap-2 text-sm">
                    {share === 1 ? <Check className="h-4 w-4 shrink-0 text-success" aria-hidden="true" /> : <span className="h-4 w-4 shrink-0 rounded-full border-2 border-slate-300 dark:border-slate-600" aria-hidden="true" />}
                    <span className={`flex-1 ${share === 1 ? 'font-bold' : ''}`}>{t(`learn.units.${unitId}.title`)}</span>
                    <span className="shrink-0 tabular-nums text-xs text-slate-500 dark:text-slate-400">
                      {t('careers.unitDone', { n: Math.round(share * 100) })}
                      {skill?.answered ? ` • ${t('careers.accuracy', { n: Math.round((skill.correct / skill.answered) * 100) })}` : ''}
                    </span>
                  </li>
                )
              })}
              {career.labs.map((id) => {
                const done = extras.includes(`lab/${id}`)
                return (
                  <li key={id} className="flex items-center gap-2 text-sm">
                    {done ? <Check className="h-4 w-4 shrink-0 text-success" aria-hidden="true" /> : <FlaskConical className="h-4 w-4 shrink-0 text-lab" aria-hidden="true" />}
                    <Link to={`/labs/extra/${id}`} className={`flex-1 underline-offset-2 hover:underline ${done ? 'font-bold' : ''}`}>
                      {t(`extraLabs.${id}.title`)}
                    </Link>
                    <span className="shrink-0 text-xs text-slate-500 dark:text-slate-400">{done ? t('learn.status.done') : t('careers.labTodo')}</span>
                  </li>
                )
              })}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">{t('careers.certs')}</h3>
            <p className="mt-1 text-sm">{career.certs.join(' • ')}</p>
          </div>

          {missingUnit ? (
            <Link to={`/guidebook/${missingUnit}`} className={primaryButton}>
              {t('careers.next', { unit: t(`learn.units.${missingUnit}.title`) })}
            </Link>
          ) : missingLab ? (
            <Link to={`/labs/extra/${missingLab}`} className={primaryButton}>
              {t('careers.nextLab', { lab: t(`extraLabs.${missingLab}.title`) })}
            </Link>
          ) : (
            <p className="rounded-xl bg-success/10 p-3 text-sm font-bold text-success-dark dark:text-success">{t('careers.ready')}</p>
          )}
        </div>
      )}
    </Card>
  )
}

export default function CareersPage() {
  const { t } = useI18n()
  const partOn = usePartOn()
  const [openId, setOpenId] = useState(CAREERS[0].id)

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader icon={MapIcon} title={t('nav.careers')} intro={t('careers.intro')} />
      <div className="space-y-3">
        {CAREERS.filter((career) => partOn(`careers.${career.id}`)).map((career) => (
          <Role key={career.id} career={career} open={openId === career.id} onToggle={() => setOpenId(openId === career.id ? null : career.id)} />
        ))}
      </div>
      <p className="pb-4 text-xs text-slate-500 dark:text-slate-400">{t('careers.disclaimer')}</p>
    </div>
  )
}
