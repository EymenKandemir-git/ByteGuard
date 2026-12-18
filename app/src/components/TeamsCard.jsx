// Red Team vs Blue Team (on the Leagues page): every week each learner joins
// one of two teams, and all the XP they earn that week pulls the rope.
// The teams are compared by average XP per member, so a smaller team can still win.
// Only counts and averages are shown, never names. Needs the server.
import { Shield, Swords } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '../auth/api.js'
import { API_ENABLED } from '../config.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { Card, monoTag } from './ui.jsx'

const TEAM_STYLE = {
  red: { text: 'text-alert', bg: 'bg-alert', soft: 'border-alert/40 bg-alert/10', icon: Swords },
  blue: { text: 'text-sky-700 dark:text-sky-400', bg: 'bg-sky-600', soft: 'border-sky-500/40 bg-sky-500/10', icon: Shield },
}

export default function TeamsCard() {
  const { t, formatNumber, formatDate } = useI18n()
  const [data, setData] = useState(null)
  const [failed, setFailed] = useState(!API_ENABLED)

  useEffect(() => {
    if (!API_ENABLED) return
    let live = true
    api('/arena/teams')
      .then((res) => live && setData(res))
      .catch(() => live && setFailed(true))
    return () => {
      live = false
    }
  }, [])

  const title = (
    <h2 className="flex items-center gap-2 text-lg font-extrabold">
      <Swords className="h-5 w-5 text-alert" aria-hidden="true" /> {t('teams.title')}
    </h2>
  )

  if (failed || !data) {
    return (
      <Card className="p-5">
        {title}
        <p className="mt-1 text-sm text-muted">{failed ? t('teams.offline') : t('teams.loading')}</p>
      </Card>
    )
  }

  const { red, blue, team } = data
  const total = red.average + blue.average
  // Where the knot is (0 = far left, red side; 100 = far right, blue side).
  const knot = total === 0 ? 50 : 50 - 40 * ((red.average - blue.average) / total)
  const mine = TEAM_STYLE[team]
  const MyIcon = mine.icon
  const leader = red.average === blue.average ? null : red.average > blue.average ? 'red' : 'blue'

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        {title}
        <span className={monoTag}>{t('teams.endsOn', { date: formatDate(data.endsOn) })}</span>
      </div>
      <p className="mt-1 text-sm text-muted">{t('teams.intro')}</p>

      <div className={`mt-4 flex items-center gap-3 rounded-xl border-[1.5px] px-4 py-3 ${mine.soft}`}>
        <MyIcon className={`h-6 w-6 shrink-0 ${mine.text}`} aria-hidden="true" />
        <div className="min-w-0">
          <p className={`font-extrabold ${mine.text}`}>{t(`teams.yourTeam.${team}`)}</p>
          <p className="text-sm text-muted">{t('teams.yourXp', { xp: formatNumber(data.myXp) })}</p>
        </div>
      </div>

      {/* The rope */}
      <div className="mt-5" role="img" aria-label={t('teams.ropeLabel', { red: red.average, blue: blue.average })}>
        <div className="mb-1 flex justify-between text-xs font-extrabold">
          <span className={TEAM_STYLE.red.text}>{t('teams.red')}</span>
          <span className={TEAM_STYLE.blue.text}>{t('teams.blue')}</span>
        </div>
        <div className="relative h-3 rounded-full bg-line">
          <div className="absolute inset-y-0 left-0 rounded-l-full bg-alert/70" style={{ width: `${knot}%` }} />
          <div className="absolute inset-y-0 right-0 rounded-r-full bg-sky-600/70" style={{ width: `${100 - knot}%` }} />
          <div className="absolute top-1/2 h-6 w-2 -translate-x-1/2 -translate-y-1/2 rounded-sm border-2 border-card bg-ink transition-all duration-700" style={{ left: `${knot}%` }} />
          <div className="absolute inset-y-[-4px] left-1/2 w-px bg-muted" aria-hidden="true" />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
        {['red', 'blue'].map((id) => (
          <div key={id} className={`rounded-xl border-[1.5px] p-3 ${TEAM_STYLE[id].soft}`}>
            <p className={`font-extrabold ${TEAM_STYLE[id].text}`}>{t(`teams.${id}`)}</p>
            <p className="font-mono text-lg font-extrabold">{t('teams.average', { xp: formatNumber(data[id].average) })}</p>
            <p className="text-xs text-muted">{t('teams.members', { n: data[id].members, xp: formatNumber(data[id].xp) })}</p>
          </div>
        ))}
      </div>

      <p className="mt-3 text-sm font-bold">{leader ? t(`teams.leading.${leader}`) : t('teams.tied')}</p>
      {data.lastWeek && (
        <p className="mt-1 text-xs text-muted">
          {data.lastWeek.winner === 'draw' ? t('teams.lastDraw') : t(`teams.lastWinner.${data.lastWeek.winner}`, data.lastWeek)}
        </p>
      )}
    </Card>
  )
}
