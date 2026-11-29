// The bell in the header (blueprint #90: notification centre). It lists what
// happened recently: badges, quests, unit chests, streak milestones, events.
// Everything stays on this device; there are no emails or push messages.
import { Award, Bell, CalendarCheck, Flame, Gem, Gift, Wrench } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import { useProgress } from '../../progress.jsx'

const ICONS = { badge: Award, quest: CalendarCheck, chest: Gift, event: Gift, streak: Flame, repair: Wrench }

function noteText(note, t) {
  const v = note.values ?? {}
  switch (note.kind) {
    case 'badge':
      return t('notify.badge', { badge: t(`profile.badges.${v.badge}.title`) })
    case 'quest':
      return t('notify.quest', { quest: t(`quests.${v.quest}`, { n: v.goal }), n: v.reward })
    case 'chest':
      return t('notify.chest', { unit: t(`learn.units.${v.unit}.title`), n: v.gems })
    case 'event':
      return t('notify.event', { event: t(`events.${v.event}.title`) })
    case 'streak':
      return t('notify.streak', { n: v.n })
    case 'repair':
      return t('notify.repair', { n: v.n })
    default:
      return ''
  }
}

export default function Notifications() {
  const { t, language } = useI18n()
  const { notifications = [], readNotifications, clearNotifications } = useProgress()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const unread = notifications.filter((note) => !note.read).length
  // The newest "mark as read" action, so the effect below only depends on "open".
  const markRead = useRef(readNotifications)
  useEffect(() => {
    markRead.current = readNotifications
  })

  // Close on outside click or Escape; mark everything read when closing.
  useEffect(() => {
    if (!open) return undefined
    const onClick = (event) => !ref.current?.contains(event.target) && setOpen(false)
    const onKey = (event) => event.key === 'Escape' && setOpen(false)
    document.addEventListener('click', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('click', onClick)
      document.removeEventListener('keydown', onKey)
      markRead.current()
    }
  }, [open])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={t('notify.title', { n: unread })}
        title={t('notify.title', { n: unread })}
        className="relative rounded-xl bg-slate-100 p-2.5 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
      >
        <Bell className="h-4 w-4" aria-hidden="true" />
        {unread > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-alert px-1 text-[11px] font-black text-white">{unread}</span>}
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-80 max-w-[calc(100vw-1.5rem)] animate-pop rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl dark:border-slate-700 dark:bg-card-dark" role="dialog" aria-label={t('notify.heading')}>
          <div className="flex items-center justify-between px-1">
            <h2 className="font-display font-black">{t('notify.heading')}</h2>
            {notifications.length > 0 && (
              <button type="button" onClick={clearNotifications} className="text-xs font-bold text-slate-500 hover:underline">
                {t('notify.clear')}
              </button>
            )}
          </div>
          {notifications.length === 0 ? (
            <p className="px-1 py-4 text-sm text-slate-500">{t('notify.empty')}</p>
          ) : (
            <ul className="mt-2 max-h-80 space-y-1 overflow-y-auto">
              {notifications.map((note) => {
                const Icon = ICONS[note.kind] ?? Gem
                return (
                  <li key={note.id} className={`flex items-start gap-2 rounded-xl px-2 py-2 text-sm ${note.read ? '' : 'bg-brand/10'}`}>
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                    <span className="flex-1">
                      {noteText(note, t)}
                      <span className="block text-xs text-slate-500">{new Date(note.date).toLocaleString(language, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
