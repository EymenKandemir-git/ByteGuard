// Extra cards on the Learn page:
// - StreakRisk:     "your streak ends at midnight" when today has no lesson yet
// - EventCard:      this month's themed event and its limited-time badge
// - WhatsNewDialog: the release notes, shown once after an update
import { CalendarClock, Flame, Gift, Sparkles, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { activeEvent, eventXp } from '../data/events.js'
import { LATEST_RELEASE, RELEASES } from '../data/releaseNotes.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { dayKey, useProgress } from '../progress.jsx'
import Mascot from './Mascot.jsx'
import { ProgressBar, primaryButton } from './ui.jsx'

export function StreakRisk() {
  const { t } = useI18n()
  const { streak, lastActiveDay, freezes } = useProgress()
  const [hour] = useState(() => new Date().getHours())
  if (streak === 0 || lastActiveDay === dayKey()) return null
  const late = hour >= 18
  return (
    <div className={`flex items-center gap-3 rounded-2xl border-[1.5px] px-4 py-3 ${late ? 'border-alert/50 bg-alert/10' : 'border-xp/50 bg-xp/10'}`} role="status">
      <Flame className={`h-8 w-8 shrink-0 ${late ? 'text-alert' : 'text-xp'}`} aria-hidden="true" />
      <p className="flex-1 text-sm font-semibold">
        {t(late ? 'streakRisk.late' : 'streakRisk.early', { n: streak })} {freezes > 0 && t('streakRisk.freeze', { n: freezes })}
      </p>
    </div>
  )
}

export function EventCard() {
  const { t } = useI18n()
  const { history, eventBadges = [] } = useProgress()
  const [today] = useState(() => dayKey())
  const event = activeEvent(today)
  if (!event) return null
  const xp = eventXp(event, history)
  const won = eventBadges.includes(event.id)
  const daysLeft = Math.max(0, Math.round((new Date(`${event.end}T12:00:00`) - new Date(`${today}T12:00:00`)) / 86400000))
  return (
    <section className="overflow-hidden rounded-2xl border-[1.5px] border-line bg-card" aria-labelledby="event-title">
      <div className="flex items-center gap-3 border-b-[1.5px] border-line px-4 py-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] border-[1.5px] border-lab/30 bg-lab/10 text-lab dark:text-violet-300">
          <Gift className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-mono text-xs font-bold text-lab dark:text-violet-300">{t('events.label')}</p>
          <h2 id="event-title" className="font-extrabold leading-tight">{t(`events.${event.id}.title`)}</h2>
        </div>
        <span className="flex shrink-0 items-center gap-1 rounded-md border border-line bg-surface px-2 py-0.5 font-mono text-[11px] font-bold text-muted">
          <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" /> {t('events.daysLeft', { n: daysLeft })}
        </span>
      </div>
      <div className="space-y-2 p-4">
        <p className="text-sm text-muted">{t(`events.${event.id}.text`, { goal: event.goal })}</p>
        <ProgressBar percent={Math.min(100, (xp / event.goal) * 100)} colorClass="bg-lab dark:bg-violet-400" label={t('events.progress', { xp: Math.min(xp, event.goal), goal: event.goal })} />
        <p className="text-xs font-bold text-muted">
          {won ? t('events.won', { badge: t(`profile.badges.${event.badge}.title`) }) : t('events.progress', { xp: Math.min(xp, event.goal), goal: event.goal })}
        </p>
      </div>
    </section>
  )
}

const SEEN_KEY = 'seen-release'

// open + onClose: controlled (Settings). Without them it opens by itself once per release.
export function WhatsNewDialog({ open: controlledOpen, onClose }) {
  const { t } = useI18n()
  const { completed } = useProgress()
  // Only returning learners see it; brand-new learners have nothing to compare with.
  const unseen = localStorage.getItem(SEEN_KEY) !== LATEST_RELEASE
  const [autoOpen, setAutoOpen] = useState(() => unseen && completed.length > 0)
  useEffect(() => {
    if (unseen && completed.length === 0) localStorage.setItem(SEEN_KEY, LATEST_RELEASE)
  }, [unseen, completed.length])
  const open = controlledOpen ?? autoOpen

  function close() {
    localStorage.setItem(SEEN_KEY, LATEST_RELEASE)
    setAutoOpen(false)
    onClose?.()
  }

  useEffect(() => {
    if (!open) return undefined
    const onKey = (event) => event.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!open) return null
  const release = RELEASES[0]
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="whats-new-title">
      <div className="max-h-[85vh] w-full max-w-md animate-pop overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl dark:bg-card-dark">
        <div className="flex items-start gap-3">
          <Mascot className="h-14 w-14 shrink-0" mood="wow" />
          <div className="flex-1">
            <h2 id="whats-new-title" className="flex items-center gap-2 font-display text-xl font-extrabold">
              <Sparkles className="h-5 w-5 text-xp" aria-hidden="true" /> {t('whatsNew.title')}
            </h2>
            <p className="text-xs text-slate-500">{t('whatsNew.version', { version: release.version })}</p>
          </div>
          <button type="button" onClick={close} className="rounded-xl p-1.5 hover:bg-hover" aria-label={t('whatsNew.close')}>
            <X className="h-5 w-5" />
          </button>
        </div>
        <ul className="mt-4 space-y-2">
          {release.items.map((item) => (
            <li key={item} className="rounded-xl bg-slate-50 px-3 py-2 text-sm dark:bg-midnight">
              <span className="font-bold">{t(`whatsNew.items.${item}.title`)}</span>{' '}
              <span className="text-muted">{t(`whatsNew.items.${item}.text`)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-col gap-2">
          <button type="button" onClick={close} className={`${primaryButton} w-full`} autoFocus>
            {t('whatsNew.ok')}
          </button>
          <Link to="/puzzles" onClick={close} className="text-center text-sm font-bold text-brand-dark underline dark:text-brand">
            {t('whatsNew.tryPuzzles')}
          </Link>
        </div>
      </div>
    </div>
  )
}
