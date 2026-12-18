// The weekly league (Leagues page and the left panel). Groups of up to 30
// learners of the same tier race for XP from Monday to Sunday; the top 5 move
// up a tier, the bottom 5 move down. The table comes from the server
// (/api/arena/league). Other learners show as "Learner" with their Byte,
// unless they switched on "Show my name in the league" in Settings.
// Without the server, only the learner's own XP is shown.
import { ArrowDown, ArrowUp, Trophy } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthProvider.jsx'
import { api } from '../auth/api.js'
import { API_ENABLED } from '../config.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { useProgress } from '../progress.jsx'
import Mascot from './Mascot.jsx'
import { Card, monoTag } from './ui.jsx'

// One request shared by the page and the left panel. It is asked again when
// the learner's XP for the week changes (after the progress has been saved).
let cache = { key: null, data: null, promise: null }
function loadLeague(key) {
  if (cache.key === key && (cache.data || cache.promise)) return cache.promise ?? Promise.resolve(cache.data)
  const promise = api('/arena/league')
    .then((data) => {
      cache = { key, data, promise: null }
      return data
    })
    .catch((err) => {
      if (cache.promise === promise) cache = { key: cache.key, data: cache.data, promise: null }
      throw err
    })
  cache = { key, data: cache.data, promise }
  return promise
}

export function useLeague() {
  const auth = useAuth()
  const progress = useProgress()
  const online = API_ENABLED && Boolean(auth?.user) && !auth?.offline
  const key = online ? `${auth.user.id}:${progress.week.xp}` : null
  // A table kept from another account (after logging out and in) is not shown.
  const [data, setData] = useState(() => (key && cache.key?.split(':')[0] === key.split(':')[0] ? cache.data : null))
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!key) return
    let current = true
    // Wait a moment so the newest XP has been saved to the server first.
    const timer = setTimeout(() => {
      loadLeague(key)
        .then((next) => {
          if (!current) return
          setData(next)
          setFailed(false)
        })
        .catch(() => current && setFailed(true))
    }, cache.data ? 2500 : 0)
    return () => {
      current = false
      clearTimeout(timer)
    }
  }, [key])

  return { online, data: online ? data : null, failed: online && failed && !data }
}

const zoneOf = (data, row) => {
  const n = data.rows.length
  if (row.rank <= data.move && row.xp > 0 && data.tier < data.tiers - 1) return 'up'
  if (data.tier > 0 && (row.xp === 0 || (n > data.move * 2 && row.rank > n - data.move))) return 'down'
  return null
}

function Row({ data, row }) {
  const { t, formatNumber } = useI18n()
  const zone = zoneOf(data, row)
  return (
    <li
      className={`flex items-center gap-3 rounded-xl border-[1.5px] px-3 py-1 ${
        row.me ? 'border-brand-border bg-brand-soft font-bold text-brand-ink' : 'border-transparent'
      }`}
    >
      <span className="w-6 text-right font-mono text-sm font-bold tabular-nums">{row.rank}</span>
      <Mascot className="h-7 w-7 shrink-0" color={row.color} accessory={row.accessory} />
      <span className="min-w-0 flex-1 truncate text-sm">{row.me ? `${row.name} (${t('rail.you')})` : row.name ?? t('leagues.hidden')}</span>
      {zone === 'up' && <ArrowUp className="h-4 w-4 shrink-0 text-success-dark dark:text-success" aria-label={t('leagues.zoneUp')} />}
      {zone === 'down' && <ArrowDown className="h-4 w-4 shrink-0 text-alert" aria-label={t('leagues.zoneDown')} />}
      <span className="shrink-0 font-mono text-sm tabular-nums">{formatNumber(row.xp)} XP</span>
    </li>
  )
}

export default function LeagueCard() {
  const { t, formatNumber, formatDate } = useI18n()
  const progress = useProgress()
  const { online, data, failed } = useLeague()
  const tierName = (tier) => t(`leagues.tiers.${tier}`)

  const title = (tier) => (
    <h2 className="flex items-center gap-2 font-display text-lg font-extrabold">
      <Trophy className="h-5 w-5 text-xp" aria-hidden="true" /> {t('leagues.title', { tier: tierName(tier) })}
    </h2>
  )

  // No server (or not logged in): just the learner's own week.
  if (!online || failed || !data) {
    return (
      <Card className="flex h-full flex-col p-5">
        {title(0)}
        <div className="mt-3 flex items-center justify-between rounded-xl border border-brand/40 bg-brand/10 px-4 py-3 font-bold text-brand-ink">
          <span>1. {t('rail.you')}</span>
          <span>
            {formatNumber(progress.week.xp)} XP <span className="text-xs font-semibold opacity-80">({t('leagues.weekXp')})</span>
          </span>
        </div>
        <p className="mt-3 text-sm text-muted">{online && !failed ? t('leagues.loading') : t('leagues.offline')}</p>
      </Card>
    )
  }

  const last = data.lastWeek && data.lastWeek !== 'stay' ? data.lastWeek : null
  const topRows = data.rows.slice(0, 20)
  const myExtra = data.rows.find((r) => r.me && r.rank > 20)
  const visibleRows = myExtra ? [...topRows.slice(0, 19), myExtra] : topRows
  return (
    <Card className="flex h-full flex-col px-5 pb-2.5 pt-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        {title(data.tier)}
        <span className={monoTag}>{t('teams.endsOn', { date: formatDate(data.endsOn) })}</span>
      </div>
      <p className="mt-1 text-sm text-muted">
        {t('leagues.rules', { up: data.move, down: data.move })}
      </p>
      {last && (
        <p
          className={`mt-3 rounded-xl px-4 py-2 text-sm font-bold ${last === 'up' ? 'bg-success/15 text-success-dark dark:text-success' : 'bg-alert/10 text-alert'}`}
          role="status"
        >
          {t(last === 'up' ? 'leagues.movedUp' : 'leagues.movedDown', { tier: tierName(data.tier) })}
        </p>
      )}
      {/* The tiers, with the learner's own one highlighted */}
      <ol className="mt-4 flex flex-wrap gap-1.5" aria-label={t('leagues.tierList')}>
        {Array.from({ length: data.tiers }, (_, tier) => (
          <li
            key={tier}
            aria-current={tier === data.tier ? 'true' : undefined}
            className={`rounded-full border-[1.5px] px-2.5 py-0.5 text-xs font-bold ${
              tier === data.tier ? 'border-brand bg-brand text-on-brand' : tier < data.tier ? 'border-line text-muted' : 'border-dashed border-line text-muted'
            }`}
          >
            {tierName(tier)}
          </li>
        ))}
      </ol>
      <ul className={`mt-3 flex flex-1 flex-col ${visibleRows.length >= 10 ? 'justify-between' : 'gap-0.5'}`}>
        {visibleRows.map((row) => (
          <Row key={row.rank} data={data} row={row} />
        ))}
      </ul>
      {data.rows.length === 1 && <p className="mt-3 text-sm text-muted">{t('leagues.alone')}</p>}
    </Card>
  )
}
