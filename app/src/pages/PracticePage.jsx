// /practice  the Practice Hub: redo wrong answers, or review finished lessons.
import { BrainCircuit, ClipboardCheck, Dumbbell, Fish, RotateCcw, Shield, Target, TrendingDown } from 'lucide-react'
import { Link } from 'react-router'
import { Card, PageHeader, primaryButton, secondaryButton } from '../components/ui.jsx'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { weakestUnit } from '../insights.js'
import { PRACTICE_XP, useProgress } from '../progress.jsx'

// A <Link> that looks disabled (and can't be clicked) when "enabled" is false.
function ActionLink({ to, enabled, className, children }) {
  if (!enabled) {
    return (
      <span className={`${className} cursor-not-allowed opacity-50`} aria-disabled="true">
        {children}
      </span>
    )
  }
  return (
    <Link to={to} className={className}>
      {children}
    </Link>
  )
}

export default function PracticePage() {
  const { t } = useI18n()
  const { mistakes, completed, dueCards, bestPhish, bestExam, skills } = useProgress()
  const weak = weakestUnit(skills)

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader icon={Dumbbell} title={t('nav.practice')} intro={t('practice.intro')} />

      {/* Spaced repetition: questions come back just before you would forget them */}
      <Card className="border-2 border-brand/40 p-5">
        <div className="flex items-center gap-3">
          <BrainCircuit className="h-6 w-6 text-brand" aria-hidden="true" />
          <h2 className="font-display text-lg font-black">{t('practice.dueTitle')}</h2>
        </div>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          {dueCards.length > 0 ? t('practice.dueCount', { n: dueCards.length }) : t('practice.noneDue')}
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{t('practice.dueExplain')}</p>
        <ActionLink to="/practice/session/due" enabled={dueCards.length > 0} className={`${primaryButton} mt-4`}>
          {t('practice.startDue')}
        </ActionLink>
      </Card>

      <Card className="p-5">
        <div className="flex items-center gap-3">
          <Target className="h-6 w-6 text-xp" aria-hidden="true" />
          <h2 className="font-display text-lg font-black">{t('practice.mistakesTitle')}</h2>
        </div>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          {mistakes.length > 0 ? t('practice.mistakesCount', { n: mistakes.length }) : t('practice.noMistakes')}
        </p>
        <ActionLink to="/practice/session/mistakes" enabled={mistakes.length > 0} className={`${primaryButton} mt-4`}>
          {t('practice.startMistakes')}
        </ActionLink>
      </Card>

      <Card className="p-5">
        <div className="flex items-center gap-3">
          <RotateCcw className="h-6 w-6 text-brand" aria-hidden="true" />
          <h2 className="font-display text-lg font-black">{t('practice.reviewTitle')}</h2>
        </div>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          {completed.length > 0 ? t('practice.reviewText') : t('practice.needLesson')}
        </p>
        <ActionLink to="/practice/session/review" enabled={completed.length > 0} className={`${secondaryButton} mt-4`}>
          {t('practice.startReview')}
        </ActionLink>
      </Card>

      {/* Weak spot: the unit with the lowest accuracy (next-best practice) */}
      {weak && (
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <TrendingDown className="h-6 w-6 text-alert" aria-hidden="true" />
            <h2 className="font-display text-lg font-black">{t('practice.weakTitle')}</h2>
          </div>
          <p className="mt-2 text-slate-600 dark:text-slate-400">
            {t('practice.weakText', { unit: t(`learn.units.${weak.unit.id}.title`), n: weak.percent })}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link to="/practice/session/weak" className={primaryButton}>
              {t('practice.startWeak')}
            </Link>
            <Link to={`/guidebook/${weak.unit.id}`} className={secondaryButton}>
              {t('practice.readGuidebook')}
            </Link>
          </div>
        </Card>
      )}

      {/* Timed practice exam with a score per unit */}
      <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex items-center gap-3">
          <ClipboardCheck className="h-8 w-8 text-lab" aria-hidden="true" />
          <div>
            <h2 className="font-display text-lg font-black">{t('exam.title')}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">{bestExam > 0 ? t('exam.best', { n: bestExam }) : t('exam.short')}</p>
          </div>
        </div>
        <Link to="/practice/exam" className={secondaryButton}>
          {t('exam.open')}
        </Link>
      </Card>

      {/* Mini game from the curriculum: Phish or Legit? */}
      <Card className="flex flex-wrap items-center justify-between gap-4 bg-linear-to-br from-sky-500/10 to-brand/10 p-5">
        <div className="flex items-center gap-3">
          <Fish className="h-8 w-8 text-sky-600 dark:text-sky-400" aria-hidden="true" />
          <div>
            <h2 className="font-display text-lg font-black">{t('phishGame.title')}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">{bestPhish > 0 ? t('phishGame.best', { n: bestPhish }) : t('phishGame.short')}</p>
          </div>
        </div>
        <Link to="/practice/phish-or-legit" className={primaryButton}>
          {t('phishGame.play')}
        </Link>
      </Card>

      <p className="flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-400">
        <Shield className="h-4 w-4 shrink-0 text-alert" aria-hidden="true" />
        {t('practice.shieldTip', { xp: PRACTICE_XP })}
      </p>
    </div>
  )
}
