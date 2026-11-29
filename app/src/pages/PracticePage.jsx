// /practice  the Practice Hub: redo wrong answers, or review finished lessons.
import { BrainCircuit, Dumbbell, RotateCcw, Shield, Target } from 'lucide-react'
import { Link } from 'react-router'
import { Card, PageHeader, primaryButton, secondaryButton } from '../components/ui.jsx'
import { useI18n } from '../i18n/I18nProvider.jsx'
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
  const { mistakes, completed, dueCards } = useProgress()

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

      <p className="flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-400">
        <Shield className="h-4 w-4 shrink-0 text-alert" aria-hidden="true" />
        {t('practice.shieldTip', { xp: PRACTICE_XP })}
      </p>
    </div>
  )
}
