// /rules  the "Rules of Engagement": how an ethical hacker behaves.
import { ArrowLeft, EyeOff, FlaskConical, HeartHandshake, KeyRound, Mail, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router'
import { Card, PageHeader } from '../components/ui.jsx'
import { useI18n } from '../i18n/I18nProvider.jsx'

const RULES = [
  { id: 'r1', icon: KeyRound },
  { id: 'r2', icon: FlaskConical },
  { id: 'r3', icon: Mail },
  { id: 'r4', icon: EyeOff },
  { id: 'r5', icon: HeartHandshake },
]

export default function RulesPage() {
  const { t } = useI18n()
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link to="/learn" className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-dark hover:underline dark:text-brand">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t('guidebook.back')}
      </Link>
      <PageHeader icon={ShieldCheck} title={t('learn.rulesOfEngagement')} intro={t('rules.intro')} />
      <ol className="space-y-3">
        {RULES.map(({ id, icon: Icon }, index) => (
          <Card as="li" key={id} className="flex items-start gap-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-lab/15 text-lab dark:text-violet-300">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display font-black">
                {index + 1}. {t(`rules.${id}.title`)}
              </h2>
              <p className="mt-0.5 text-slate-600 dark:text-slate-400">{t(`rules.${id}.text`)}</p>
            </div>
          </Card>
        ))}
      </ol>
    </div>
  )
}
