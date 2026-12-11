// The left column next to every page (the son.html design): stats and rank,
// Byte's tip, daily quests, the league, and small cards from other sections
// (SideExtras.jsx) that stay in view while the page scrolls. On narrow screens
// (under 980px) it moves below the page, so the page itself comes first.
import { Flame, Gem, Shield, Trophy, Zap } from 'lucide-react'
import { Suspense, lazy } from 'react'
import { Link } from 'react-router'
import { Part } from '../../admin/Part.jsx'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import { MAX_SHIELDS, getDailyQuests, getRank, useProgress } from '../../progress.jsx'
import { useLeague } from '../LeagueCard.jsx'
import Mascot from '../Mascot.jsx'
import { ProgressBar } from '../ui.jsx'

const card = 'rounded-2xl border-[1.5px] border-line bg-card p-4'
// Loaded after the page appears, so its glossary texts don't slow the first visit.
const SideExtras = lazy(() => import('./SideExtras.jsx'))

// One coloured box in the 2×2 stats grid.
const TONES = {
  streak: 'border-streak-bd bg-streak-bg text-streak-tx',
  xp: 'border-xpbox-bd bg-xpbox-bg text-xpbox-tx',
  shield: 'border-shield-bd bg-shield-bg text-shield-tx',
  gems: 'border-gems-bd bg-gems-bg text-gems-tx',
}
function StatBox({ icon: Icon, value, label, tone }) {
  return (
    <div className={`flex items-center gap-2 rounded-xl border p-2.5 ${TONES[tone]}`}>
      <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
      <div className="min-w-0">
        <p className="text-[13.5px] font-extrabold leading-tight">{value}</p>
        <p className="text-[11px] font-semibold leading-tight text-muted [overflow-wrap:anywhere]">{label}</p>
      </div>
    </div>
  )
}

export default function SidePanel() {
  const { t, formatNumber } = useI18n()
  const progress = useProgress()
  const { streak, xp, shields, gems } = progress
  const league = useLeague().data
  const myRow = league?.rows.find((row) => row.me)
  const rank = getRank(xp)
  const quests = getDailyQuests(progress)
  const rankPercent = rank.next ? ((xp - rank.current.minXp) / (rank.next.minXp - rank.current.minXp)) * 100 : 100

  return (
    <aside className="flex flex-col gap-4 min-[980px]:h-full" aria-label={t('rail.label')}>
      {/* Stats + rank */}
      <section className={card}>
        <h2 className="sr-only">{t('rail.statsTitle')}</h2>
        <div className="mb-3.5 grid grid-cols-2 gap-2.5">
          <StatBox icon={Flame} value={streak} label={t('stats.streak')} tone="streak" />
          <StatBox icon={Zap} value={formatNumber(xp)} label={t('stats.xp')} tone="xp" />
          <StatBox icon={Shield} value={`${shields}/${MAX_SHIELDS}`} label={t('stats.shields')} tone="shield" />
          <StatBox icon={Gem} value={formatNumber(gems)} label={t('stats.gems')} tone="gems" />
        </div>
        <div className="mb-1.5 flex items-center justify-between gap-2 text-xs font-bold">
          <span>
            {t('rail.rank')}: <span className="text-brand-ink">{t(`ranks.${rank.current.id}`)}</span>
          </span>
          <span className="font-mono text-[11px] text-muted">
            {rank.next ? t('rail.rankProgress', { xp: formatNumber(xp), next: formatNumber(rank.next.minXp) }) : t('rail.maxRank')}
          </span>
        </div>
        <ProgressBar percent={rankPercent} label={t('rail.rank')} />
      </section>

      {/* Byte's tip */}
      <Part id="layout.sidebarTip">
        <section className={`${card} flex items-start gap-3`}>
          <Mascot className="h-10 w-10 shrink-0" />
          <div>
            <h2 className="font-mono text-xs font-bold text-brand-ink">{t('rail.tipTitle')}</h2>
            <p className="mt-1 border-l-[3px] border-brand pl-2.5 text-[13px] font-semibold leading-snug">{t('rail.tip')}</p>
          </div>
        </section>
      </Part>

      {/* Daily quests */}
      <Part id="layout.railQuests">
        <section className={card}>
          <h2 className="mb-1 text-sm font-extrabold">{t('rail.quests')}</h2>
          <ul className="divide-y divide-line">
            {quests.map((quest) => (
              <li key={quest.id} className="py-2.5 last:pb-0">
                <div className="mb-1.5 flex justify-between gap-2 text-[12.5px] font-bold">
                  <span>{t(`quests.${quest.id}`, { n: quest.goal })}</span>
                  <span className="shrink-0 font-mono text-[11.5px] text-muted">
                    {Math.min(quest.done, quest.goal)}/{quest.goal}
                  </span>
                </div>
                <ProgressBar percent={Math.min(100, (quest.done / quest.goal) * 100)} label={t(`quests.${quest.id}`, { n: quest.goal })} />
                <p className="mt-1.5 text-[11px] font-bold text-gems-tx">{t('rail.questReward', { n: quest.reward })}</p>
              </li>
            ))}
          </ul>
        </section>
      </Part>

      {/* This week's league: your place and XP (the full table is on the Leagues page) */}
      <Part id="layout.railLeague">
        <Link to="/leagues" className={`${card} block hover:border-brand-border`}>
          <h2 className="mb-3 flex items-center gap-2 text-sm font-extrabold">
            <Trophy className="h-4 w-4 text-xp" aria-hidden="true" />
            {t('leagues.title', { tier: t(`leagues.tiers.${league?.tier ?? 0}`) })}
          </h2>
          <div className="flex items-center justify-between rounded-[10px] border-[1.5px] border-brand-border bg-brand-soft px-3 py-2 text-[13px] font-bold text-brand-ink">
            <span>
              {myRow?.rank ?? 1}. {t('rail.you')}
            </span>
            <span className="font-mono text-xs">{formatNumber(myRow?.xp ?? progress.week.xp)} XP</span>
          </div>
          <p className="mt-3 text-xs leading-snug text-muted">
            {league ? t('rail.leaguePlace', { rank: myRow?.rank ?? 1, n: league.rows.length }) : t('rail.leagueWeek')}
          </p>
        </Link>
      </Part>

      {/* Word of the day, threat, crisis, puzzles, reviews: they stay in view below the header while scrolling */}
      <Part id="layout.railExtras">
        <div className="min-[980px]:sticky min-[980px]:top-[calc(var(--header-h,4rem)+1rem)] min-[980px]:max-h-[calc(100vh-var(--header-h,4rem)-2rem)] min-[980px]:overflow-y-auto">
          <Suspense fallback={null}>
            <SideExtras />
          </Suspense>
        </div>
      </Part>
    </aside>
  )
}
