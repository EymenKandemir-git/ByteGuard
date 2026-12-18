// /threat             this week's threat: a short article and a quick check
// /threat/:threatId   an older threat from the archive
// Curriculum §11: what happened, how it worked, who is affected, a check, and a
// link to the lesson that teaches the defence. Old threats stay in a searchable archive.
import {
  ArrowRight,
  Award,
  BookOpen,
  Bug,
  Check,
  CheckCircle2,
  FlaskConical,
  Globe,
  KeyRound,
  Package,
  Radar,
  Search,
  ShieldCheck,
  Siren,
  Usb,
  Users,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { Card, PageHeader, ProgressBar, monoTag, primaryButton, secondaryButton } from '../components/ui.jsx'
import { infoCards } from '../content/index.js'
import { GLOSSARY_PATTERN, findTerm } from '../data/glossary.js'
import { useGlossary } from '../data/localized.js'
import { STEP_XP, THREATS, findStep, stepKey } from '../data/units.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { REPLAY_XP, useProgress } from '../progress.jsx'

const VECTOR_ICONS = {
  web: Globe,
  usb: Usb,
  supplyChain: Package,
  social: Users,
  identity: KeyRound,
  malware: Bug,
}
const VECTORS = ['all', 'web', 'usb', 'supplyChain', 'social', 'identity', 'malware']
const VECTOR_KEYS = ['web', 'usb', 'supplyChain', 'social', 'identity', 'malware']

// Fallback glossary term IDs per attack vector so every briefing surfaces 4-6 relevant terms.
const VECTOR_TERMS = {
  web: ['sql-injection', 'parameterized-query', 'patch', 'firewall', 'https'],
  usb: ['malware', 'defence-in-depth', 'patch', 'least-privilege', 'port'],
  supplyChain: ['patch', 'integrity', 'hash', 'least-privilege', 'server'],
  social: ['phishing', 'social-engineering', 'spoofing', 'vishing', 'smishing'],
  identity: ['mfa', 'passkey', 'credential-stuffing', 'authentication', 'least-privilege'],
  malware: ['malware', 'ransomware', 'backup', 'patch', 'attack-surface'],
}

export default function ThreatPage() {
  const { t, language } = useI18n()
  const { completed } = useProgress()
  const glossaryEntries = useGlossary()
  const { threatId } = useParams()
  const [query, setQuery] = useState('')
  const [vector, setVector] = useState('all')
  const [selectedTermId, setSelectedTermId] = useState(null)

  const threat = threatId ? THREATS.find((item) => item.id === threatId) : THREATS[0]

  // Extract relevant glossary terms from the threat's English briefing text,
  // mapped to the learner's active language and topped up with vector terms.
  const briefingTerms = useMemo(() => {
    if (!threat) return []
    const byId = new Map(glossaryEntries.map((entry) => [entry.id, entry]))
    const enCards = infoCards('en', 'threat', threat.id)
    const text = enCards.map((c) => `${c.title ?? ''} ${c.text ?? ''}`).join(' ')
    const ids = []
    for (const match of text.matchAll(GLOSSARY_PATTERN)) {
      const found = findTerm(match[0])
      if (found && !ids.includes(found.id)) ids.push(found.id)
    }
    for (const fallbackId of VECTOR_TERMS[threat.vector] ?? []) {
      if (ids.length >= 5) break
      if (!ids.includes(fallbackId)) ids.push(fallbackId)
    }
    return ids.slice(0, 6).map((id) => byId.get(id)).filter(Boolean)
  }, [threat, glossaryEntries])

  if (!threat) return <Navigate to="/threat" replace />

  const [headline, ...cards] = infoCards(language, 'threat', threat.id)
  const done = completed.includes(stepKey('threat', threat.id))
  const completedCount = THREATS.filter((item) => completed.includes(stepKey('threat', item.id))).length
  const [skillUnit, skillStep] = threat.skill.split('/')
  const isCurrent = threat.id === THREATS[0].id
  const week = new Date(`${threat.week}T12:00:00`).toLocaleDateString(language, { day: 'numeric', month: 'long', year: 'numeric' })
  const VectorIcon = VECTOR_ICONS[threat.vector] ?? Radar

  const xpEarned = completedCount * STEP_XP.threat
  const xpLeft = (THREATS.length - completedCount) * STEP_XP.threat
  const nextUnread = THREATS.find((item) => item.id !== threat.id && !completed.includes(stepKey('threat', item.id)))
  const activeTerm = briefingTerms.find((entry) => entry.id === selectedTermId) ?? briefingTerms[0] ?? null

  const q = query.trim().toLowerCase()
  const archive = THREATS.filter((item) => item.id !== threat.id)
    .filter((item) => vector === 'all' || item.vector === vector)
    .map((item) => ({ ...item, cards: infoCards(language, 'threat', item.id) }))
    .filter((item) => !q || item.cards.some((card) => `${card.title} ${card.text}`.toLowerCase().includes(q)))

  return (
    <div className="page-grid items-stretch">
      <PageHeader icon={Radar} title={t('nav.threat')} intro={`${completedCount}/${THREATS.length} ${t('threat.done')}`} />

      {/* Left column: featured briefing + radar progress + vector defences + glossary & links */}
      <div className="flex flex-col gap-4 pb-4">
        <Card className="overflow-hidden p-0">
          <div className="bg-linear-to-br from-alert to-xp px-5 py-5 text-white">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-bold font-mono opacity-90">
                {isCurrent ? t('threat.label') : t('threat.archiveLabel')} • {t('threat.week', { date: week })}
              </p>
              {threat.vector && (
                <span className="inline-flex items-center gap-1 rounded-full bg-black/25 px-2.5 py-0.5 text-xs font-bold">
                  <VectorIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  {t(`threat.vectors.${threat.vector}`)}
                  {threat.year ? ` (${threat.year})` : ''}
                </span>
              )}
            </div>
            <h2 className="mt-1.5 font-display text-2xl font-extrabold">{headline.title}</h2>
          </div>
          <div className="space-y-4 p-5">
            <p className="leading-relaxed text-slate-700 dark:text-slate-300">{headline.text}</p>
            {cards.map((card) => (
              <div key={card.title}>
                <h3 className="font-display font-extrabold">{card.title}</h3>
                <p className="mt-0.5 leading-relaxed text-slate-700 dark:text-slate-300">{card.text}</p>
              </div>
            ))}
            {findStep(skillUnit, skillStep) && (
              <Link to={`/guidebook/${skillUnit}`} className="flex items-center gap-2 rounded-xl bg-brand/10 px-3 py-2 text-sm font-bold text-brand-ink">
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

        {/* Threat radar progress & interactive vector coverage */}
        <Card className="p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-base font-extrabold">
                <Award className="h-4 w-4 text-brand-ink" aria-hidden="true" /> {t('threat.radarTitle')}
              </h2>
              <p className="mt-0.5 text-xs text-muted">{t('threat.radarIntro')}</p>
            </div>
            <span className={monoTag}>
              {completedCount}/{THREATS.length}
            </span>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl border border-line bg-surface/60 p-2">
              <p className="font-mono text-base font-extrabold text-ink">
                {completedCount}/{THREATS.length}
              </p>
              <p className="text-[11px] font-semibold text-muted">{t('threat.briefingsDone')}</p>
            </div>
            <div className="rounded-xl border border-xpbox-bd bg-xpbox-bg p-2">
              <p className="font-mono text-base font-extrabold text-xpbox-tx">+{xpEarned}</p>
              <p className="text-[11px] font-semibold text-muted">{t('threat.xpEarned')}</p>
            </div>
            <div className="rounded-xl border border-brand-border bg-brand-soft p-2">
              <p className="font-mono text-base font-extrabold text-brand-ink">+{xpLeft}</p>
              <p className="text-[11px] font-semibold text-muted">{t('threat.xpAvailable')}</p>
            </div>
          </div>

          <div className="mt-3">
            <ProgressBar percent={(completedCount / THREATS.length) * 100} label={t('threat.radarTitle')} />
          </div>

          <p className="mt-3 text-[11px] font-bold text-muted">{t('threat.vectorBreakdown')}</p>
          <div className="mt-1.5 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {VECTOR_KEYS.map((v) => {
              const Icon = VECTOR_ICONS[v] ?? Radar
              const items = THREATS.filter((item) => item.vector === v)
              const cleared = items.filter((item) => completed.includes(stepKey('threat', item.id))).length
              const active = vector === v
              return (
                <button
                  key={v}
                  type="button"
                  onClick={() => setVector(active ? 'all' : v)}
                  aria-pressed={active}
                  className={`flex items-center justify-between gap-1.5 rounded-xl border px-2.5 py-1.5 text-left transition ${
                    active
                      ? 'border-brand bg-brand-soft text-brand-ink'
                      : 'border-line bg-surface/50 text-ink hover:border-brand/50'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-1.5">
                    <Icon className="h-3.5 w-3.5 shrink-0 text-brand-ink" aria-hidden="true" />
                    <span className="truncate text-xs font-bold">{t(`threat.vectors.${v}`)}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[11px] font-bold text-muted">
                    {cleared}/{items.length}
                  </span>
                </button>
              )
            })}
          </div>
        </Card>

        {/* Practical defence controls for the active threat's attack vector */}
        <Card className="p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-base font-extrabold">
                <ShieldCheck className="h-4 w-4 text-brand-ink" aria-hidden="true" /> {t('threat.defenceTitle')}
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                {t('threat.defenceIntro', { vector: t(`threat.vectors.${threat.vector}`) })}
              </p>
            </div>
            <span className={monoTag}>
              <VectorIcon className="h-3 w-3" aria-hidden="true" /> {t(`threat.vectors.${threat.vector}`)}
            </span>
          </div>

          <ul className="mt-3 space-y-2 text-xs">
            {['0', '1', '2'].map((index) => (
              <li key={index} className="flex items-start gap-2 rounded-xl border border-line bg-surface/60 px-3 py-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-ink" aria-hidden="true" />
                <span className="leading-relaxed text-ink">{t(`threat.controls.${threat.vector}.${index}`)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {findStep(skillUnit, skillStep) && (
              <Link to={`/guidebook/${skillUnit}`} className={`${secondaryButton} px-3 py-1.5 text-xs`}>
                <BookOpen className="h-3.5 w-3.5 text-brand-ink" aria-hidden="true" />{' '}
                {t('threat.openGuidebook', { unit: t(`learn.units.${skillUnit}.title`) })}
              </Link>
            )}
            {nextUnread ? (
              <Link to={nextUnread.id === THREATS[0].id ? '/threat' : `/threat/${nextUnread.id}`} className={`${secondaryButton} px-3 py-1.5 text-xs`}>
                {t('threat.nextUnread')} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-xpbox-bd bg-xpbox-bg px-3 py-1.5 text-xs font-bold text-xpbox-tx">
                <Check className="h-3.5 w-3.5" aria-hidden="true" /> {t('threat.allCleared')}
              </span>
            )}
          </div>
        </Card>

        {/* Key terms in this briefing + continue training (stretches to align bottom with archive) */}
        <Card className="flex flex-1 flex-col p-4">
          <div>
            <h2 className="flex items-center gap-2 text-base font-extrabold">
              <BookOpen className="h-4 w-4 text-brand-ink" aria-hidden="true" /> {t('threat.termsTitle')}
            </h2>
            <p className="mt-0.5 text-xs text-muted">{t('threat.termsIntro')}</p>

            {briefingTerms.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {briefingTerms.map((term) => {
                  const isSelected = activeTerm?.id === term.id
                  return (
                    <button
                      key={term.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedTermId(term.id)}
                      className={`rounded-full border-[1.5px] px-2.5 py-1 text-xs font-bold transition ${
                        isSelected
                          ? 'border-brand bg-brand text-on-brand'
                          : 'border-line-strong bg-surface/60 text-ink hover:border-brand'
                      }`}
                    >
                      {term.term}
                    </button>
                  )
                })}
              </div>
            )}

            {activeTerm && (
              <div className="mt-2.5 rounded-xl border border-brand-border bg-brand-soft px-3 py-2 text-xs">
                <p className="font-display text-sm font-extrabold text-brand-ink">{activeTerm.term}</p>
                <p className="mt-0.5 leading-relaxed text-ink">{activeTerm.text}</p>
              </div>
            )}
          </div>

          <div className="mt-auto pt-3">
            <div className="border-t border-line pt-3">
              <p className="text-[11px] font-extrabold uppercase tracking-wide text-muted">{t('threat.continueTitle')}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Link to="/crisis" className={`${secondaryButton} px-3 py-1.5 text-xs`}>
                  <Siren className="h-3.5 w-3.5 text-alert" aria-hidden="true" /> {t('threat.openCrisis')}
                </Link>
                <Link to="/labs" className={`${secondaryButton} px-3 py-1.5 text-xs`}>
                  <FlaskConical className="h-3.5 w-3.5 text-brand-ink" aria-hidden="true" /> {t('threat.openLabs')}
                </Link>
                <Link to="/glossary" className={`${secondaryButton} px-3 py-1.5 text-xs`}>
                  <BookOpen className="h-3.5 w-3.5 text-brand-ink" aria-hidden="true" /> {t('threat.openGlossary')}
                </Link>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* The archive */}
      <section className="space-y-3 pb-4" aria-labelledby="archive-title">
        <h2 id="archive-title" className="font-display text-xl font-extrabold">{t('threat.archiveTitle')}</h2>
        <label className="flex items-center gap-2 rounded-xl border-[1.5px] border-line-strong bg-card px-3 py-2">
          <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
          <span className="sr-only">{t('threat.search')}</span>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('threat.search')} className="w-full bg-transparent text-sm outline-none" />
        </label>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('threat.vectorFilter')}>
          {VECTORS.map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setVector(v)}
              className={`rounded-full border px-2.5 py-1 text-xs font-bold transition ${
                vector === v ? 'border-brand bg-brand text-on-brand' : 'border-line bg-card text-muted hover:border-brand/50 hover:text-ink'
              }`}
            >
              {t(`threat.vectors.${v}`)}
            </button>
          ))}
        </div>
        {archive.map((item) => {
          const Icon = VECTOR_ICONS[item.vector] ?? Radar
          return (
            <Link key={item.id} to={item.id === THREATS[0].id ? '/threat' : `/threat/${item.id}`} className="block rounded-2xl border border-line bg-card p-4 hover:border-brand">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-muted">
                <span>
                  {t('threat.week', { date: new Date(`${item.week}T12:00:00`).toLocaleDateString(language, { day: 'numeric', month: 'long' }) })}
                  {completed.includes(stepKey('threat', item.id)) && ` • ${t('threat.done')}`}
                </span>
                {item.vector && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-soft px-2 py-0.5 text-[11px] font-bold text-ink">
                    <Icon className="h-3 w-3 text-brand-ink" aria-hidden="true" />
                    {t(`threat.vectors.${item.vector}`)}
                  </span>
                )}
              </div>
              <p className="mt-1 font-display font-extrabold">{item.cards[0]?.title}</p>
              <p className="line-clamp-2 text-sm text-muted">{item.cards[0]?.text}</p>
            </Link>
          )
        })}
        {archive.length === 0 && <p className="text-sm text-muted">{t('threat.noResults')}</p>}
      </section>
    </div>
  )
}
