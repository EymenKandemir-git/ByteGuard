// /labs  every hands-on lab in the course.
import { Check, FlaskConical, Lock, Swords, Terminal } from 'lucide-react'
import { Link } from 'react-router'
import { Card, PageHeader, primaryButton, secondaryButton } from '../components/ui.jsx'
import { usePartOn } from '../admin/Part.jsx'
import { isUnitOn } from '../admin/store.js'
import { CHALLENGE_BONUS_XP } from '../components/lab/labMode.jsx'
import { EXTRA_LABS } from '../data/extras.js'
import { STEP_XP, allSteps, withStatus } from '../data/units.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { useProgress } from '../progress.jsx'

export default function LabsPage() {
  const { t } = useI18n()
  const { completed, unlockAll, extras = [] } = useProgress()
  const partOn = usePartOn()

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader icon={Terminal} title={t('nav.labs')} intro={t('labs.intro')} />

      {partOn('labs.pathLabs') && allSteps('lab').filter(({ unit }) => isUnitOn(unit.id)).map(({ track, unit, step }) => {
        const status = withStatus(unit, completed, unlockAll).find((item) => item.id === step.id).status
        return (
          <Card key={`${unit.id}/${step.id}`} className="p-5">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-lab text-white">
                <FlaskConical className="h-6 w-6" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t(`learn.tracks.${track.id}.tab`)} • {t(`learn.units.${unit.id}.title`)}
                </p>
                <h2 className="font-display text-lg font-black">{t(`learn.units.${unit.id}.lessons.${step.id}`)}</h2>
                <p className="text-sm font-bold text-lab dark:text-violet-300">{t('learn.xpReward', { n: STEP_XP.lab })}</p>
              </div>
            </div>
            {status === 'locked' ? (
              <p className="mt-4 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                <Lock className="h-4 w-4 shrink-0" aria-hidden="true" /> {t('labs.locked')}
              </p>
            ) : (
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Link to={`/lesson/${unit.id}/${step.id}`} className={status === 'done' ? secondaryButton : primaryButton}>
                  {t(status === 'done' ? 'labs.replay' : 'labs.open')}
                </Link>
                <Link to={`/lesson/${unit.id}/${step.id}?mode=challenge`} className={secondaryButton} title={t('labs.challengeHint')}>
                  <Swords className="h-4 w-4" aria-hidden="true" /> {t('labs.challenge', { n: CHALLENGE_BONUS_XP })}
                </Link>
                {status === 'done' && (
                  <span className="flex items-center gap-1 text-sm font-bold text-success-dark dark:text-success">
                    <Check className="h-4 w-4" aria-hidden="true" /> {t('learn.status.done')}
                  </span>
                )}
              </div>
            )}
          </Card>
        )
      })}

      {/* Extra labs: open to everyone, outside the learning path */}
      <h2 className="pt-2 font-display text-xl font-black">{t('labs.extraTitle')}</h2>
      <p className="-mt-4 text-sm text-slate-600 dark:text-slate-400">{t('labs.extraText')}</p>
      {EXTRA_LABS.filter(({ id }) => partOn(`labs.extra_${id}`)).map(({ id }) => {
        const done = extras.includes(`lab/${id}`)
        return (
          <Card key={id} className="p-5">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-lab text-white">
                <FlaskConical className="h-6 w-6" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="font-display text-lg font-black">{t(`extraLabs.${id}.title`)}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">{t(`extraLabs.${id}.text`)}</p>
                <p className="text-sm font-bold text-lab dark:text-violet-300">{t('learn.xpReward', { n: STEP_XP.lab })}</p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Link to={`/labs/extra/${id}`} className={done ? secondaryButton : primaryButton}>
                {t(done ? 'labs.replay' : 'labs.open')}
              </Link>
              <Link to={`/labs/extra/${id}?mode=challenge`} className={secondaryButton} title={t('labs.challengeHint')}>
                <Swords className="h-4 w-4" aria-hidden="true" /> {t('labs.challenge', { n: CHALLENGE_BONUS_XP })}
              </Link>
              {done && (
                <span className="flex items-center gap-1 text-sm font-bold text-success-dark dark:text-success">
                  <Check className="h-4 w-4" aria-hidden="true" /> {t('learn.status.done')}
                </span>
              )}
            </div>
          </Card>
        )
      })}
    </div>
  )
}
