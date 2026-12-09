// <Part id="learn.todayPlan">...</Part> shows its content only when the admin
// has not switched that part off. <PageGate page="ctf"> does the same for a
// whole page and sends visitors to the Learn page instead.
import { Megaphone } from 'lucide-react'
import { Navigate } from 'react-router'
import { isPageOn, isPartOn, useAdmin } from './store.js'

export function Part({ id, children }) {
  const config = useAdmin()
  return isPartOn(id, config) ? children : null
}

export function PageGate({ page, children }) {
  const config = useAdmin()
  return isPageOn(page, config) ? children : <Navigate to="/learn" replace />
}

// Hook form, for lists: const on = usePartOn(); items.filter(x => on(`ctf.c_${x.id}`))
export function usePartOn() {
  const config = useAdmin()
  return (id) => isPartOn(id, config)
}

// The banner itself (also used on the Learn page).
export function Announcement({ announcement }) {
  const tones = {
    info: 'border-sky-500/40 bg-sky-500/10 text-sky-800 dark:text-sky-200',
    success: 'border-success/40 bg-success/10 text-success-dark dark:text-success',
    warning: 'border-xp/50 bg-xp/15 text-xp-dark dark:text-xp',
  }
  return (
    <p className={`flex items-start gap-2 rounded-2xl border-[1.5px] px-4 py-3 text-sm font-semibold ${tones[announcement.tone] ?? tones.info}`} role="note">
      <Megaphone className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {announcement.text}
    </p>
  )
}

// The admin's announcement, if there is one (Learn page).
export function AnnouncementBanner() {
  const config = useAdmin()
  if (!config.announcement?.text || !isPartOn('learn.announcement', config)) return null
  return <Announcement announcement={config.announcement} />
}
