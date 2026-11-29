// /threat             this week's threat: a short article and a quick check
// /threat/:threatId   an older threat from the archive
// Curriculum §11: what happened, how it worked, who is affected, a check, and a
// link to the lesson that teaches the defence. Old threats stay in a searchable archive.
import { BookOpen, Check, Radar, Search } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { Card, PageHeader, primaryButton, secondaryButton } from '../components/ui.jsx'
import { infoCards } from '../content/index.js'
import { STEP_XP, THREATS, findStep, stepKey } from '../data/units.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { REPLAY_XP, useProgress } from '../progress.jsx'

export default function ThreatPage() {
  const { t, language } = useI18n()
  const { completed } = useProgress()
  const { threatId } = useParams()
  const [query, setQuery] = useState('')
  const threat = threatId ? THREATS.find((item) => item.id === threatId) : THREATS[0]
  if (!threat) return <Navigate to="/threat" replace />

  const [headline, ...cards] = infoCards(language, 'threat', threat.id)
  const done = completed.includes(stepKey('threat', threat.id))
  const [skillUnit, skillStep] = threat.skill.split('/')
  const isCurrent = threat.id === THREATS[0].id
  const week = new Date(`${threat.week}T12:00:00`).toLocaleDateString(language, { day: 'numeric', month: 'long', year: 'numeric' })

  const q = query.trim().toLowerCase()
  const archive = THREATS.filter((item) => item.id !== threat.id)
    .map((item) => ({ ...item, cards: infoCards(language, 'threat', item.id) }))
    .filter((item) => !q || item.cards.some((card) => `${card.title} ${card.text}`.toLowerCase().includes(q)))

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader icon={Radar} title={t('nav.threat')} />

      <Card className="overflow-hidden p-0">
        <div className="bg-linear-to-br from-alert to-xp px-5 py-5 text-white">
          <p className="text-xs font-bold uppercase tracking-widest opacity-90">
            {isCurrent ? t('threat.label') : t('threat.archiveLabel')} • {t('threat.week', { date: week })}
          </p>
          <h2 className="mt-1 font-display text-2xl font-black">{headline.title}</h2>
        </div>
        <div className="space-y-4 p-5">
          <p className="leading-relaxed text-slate-700 dark:text-slate-300">{headline.text}</p>
          {cards.map((card) => (
            <div key={card.title}>
              <h3 className="font-display font-black">{card.title}</h3>
              <p className="mt-0.5 leading-relaxed text-slate-700 dark:text-slate-300">{card.text}</p>
            </div>
          ))}
          {findStep(skillUnit, skillStep) && (
            <Link to={`/guidebook/${skillUnit}`} className="flex items-center gap-2 rounded-xl bg-brand/10 px-3 py-2 text-sm font-bold text-brand-dark dark:text-brand">
              <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" /> {t('threat.skillLink', { lesson: t(`learn.units.${skillUnit}.lessons.${skillStep}`) })}
            </Link>
          )}
        </div>
      </Card>

      <div className="flex flex-wrap items-center gap-3">
        <Link to={`/lesson/threat/${threat.id}`} className={done ? secondaryButton : primaryButton}>
          {t(done ? 'threat.again' : 'threat.start')} • {t('learn.xpReward', { n: done ? REPLAY_XP : STEP_XP.threat })}
        </Link>
        {done && (
          <span className="flex items-center gap-1 text-sm font-bold text-success-dark dark:text-success">
            <Check className="h-4 w-4" aria-hidden="true" /> {t('threat.done')}
          </span>
        )}
      </div>

      {/* The archive */}
      <section className="space-y-3 pb-4" aria-labelledby="archive-title">
        <h2 id="archive-title" className="font-display text-xl font-black">{t('threat.archiveTitle')}</h2>
        <label className="flex items-center gap-2 rounded-xl border-2 border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-card-dark">
          <Search className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
          <span className="sr-only">{t('threat.search')}</span>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('threat.search')} className="w-full bg-transparent text-sm outline-none" />
        </label>
        {archive.map((item) => (
          <Link key={item.id} to={item.id === THREATS[0].id ? '/threat' : `/threat/${item.id}`} className="block rounded-2xl border border-slate-200 bg-white p-4 hover:border-brand dark:border-slate-700 dark:bg-card-dark">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t('threat.week', { date: new Date(`${item.week}T12:00:00`).toLocaleDateString(language, { day: 'numeric', month: 'long' }) })}
              {completed.includes(stepKey('threat', item.id)) && ` • ${t('threat.done')}`}
            </p>
            <p className="font-display font-black">{item.cards[0]?.title}</p>
            <p className="line-clamp-2 text-sm text-slate-600 dark:text-slate-400">{item.cards[0]?.text}</p>
          </Link>
        ))}
        {archive.length === 0 && <p className="text-sm text-slate-500">{t('threat.noResults')}</p>}
      </section>
    </div>
  )
}
