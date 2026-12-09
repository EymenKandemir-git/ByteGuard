// The bell in the footer (blueprint #90: notification centre); the list opens upwards. It lists what
// happened recently: badges, quests, unit chests, streak milestones, events.
// Everything stays on this device; there are no emails or push messages.
import { Award, Bell, CalendarCheck, Flame, Gem, Gift, Wrench } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import { useProgress } from '../../progress.jsx'
import { iconButton } from '../ui.jsx'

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
        className={iconButton}
      >
        <Bell className="h-4 w-4" aria-hidden="true" />
        {unread > 0 && <span className="absolute right-1.5 top-1.5 h-[7px] w-[7px] rounded-full border-[1.5px] border-card bg-red-500" aria-hidden="true" />}
      </button>
      {open && (
        <div className="fixed inset-x-3 bottom-20 z-50 overflow-hidden rounded-[14px] border-[1.5px] border-line bg-card shadow-[0_12px_28px_rgba(0,0,0,0.14)] sm:absolute sm:inset-x-auto sm:bottom-full sm:right-0 sm:mb-2.5 sm:w-80" role="dialog" aria-label={t('notify.heading')}>
          <div className="flex items-center justify-between border-b border-line px-3.5 py-2.5">
            <h2 className="text-[12.5px] font-extrabold">{t('notify.heading')}</h2>
            {notifications.length > 0 && (
              <button type="button" onClick={clearNotifications} className="font-mono text-[11px] font-bold text-brand-ink hover:underline">
                {t('notify.clear')}
              </button>
            )}
          </div>
          {notifications.length === 0 ? (
            <p className="px-3.5 py-4 text-[12.5px] text-muted">{t('notify.empty')}</p>
          ) : (
            <ul className="max-h-60 divide-y divide-line overflow-y-auto">
              {notifications.map((note) => {
                const Icon = ICONS[note.kind] ?? Gem
                return (
                  <li key={note.id} className={`flex items-start gap-2 px-3.5 py-2.5 text-[12.5px] leading-snug ${note.read ? '' : 'bg-brand-soft/60'}`}>
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-brand-ink" aria-hidden="true" />
                    <span className="flex-1">
                      {noteText(note, t)}
                      <span className="mt-1 block font-mono text-[10.5px] text-muted">{new Date(note.date).toLocaleString(language, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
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
