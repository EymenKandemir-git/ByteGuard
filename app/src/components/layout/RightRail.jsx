// Right-hand panel on big screens (1024px+): stats, rank, daily quests, league.
import { Part } from '../../admin/Part.jsx'
import { Flame, Gem, Shield, Trophy, Zap } from 'lucide-react'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import { Card, ProgressBar } from '../ui.jsx'
import { MAX_SHIELDS, getDailyQuests, getRank, useProgress } from '../../progress.jsx'

// One coloured tile in the 2×2 stats grid.
function StatTile({ icon: Icon, value, label, tone }) {
  const tones = {
    amber: 'border-xp/30 bg-xp/10 text-xp-dark dark:text-xp',
    teal: 'border-brand/30 bg-brand/10 text-brand-dark dark:text-brand',
    red: 'border-alert/30 bg-alert/10 text-alert',
    sky: 'border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-400',
  }
  return (
    <div className={`flex items-center gap-2.5 rounded-xl border p-3 ${tones[tone]}`}>
      <Icon className="h-6 w-6 shrink-0" aria-hidden="true" />
      <div className="min-w-0">
        <p className="font-display text-lg font-black leading-none">{value}</p>
        <p className="mt-0.5 truncate text-xs font-semibold text-slate-600 dark:text-slate-400">{label}</p>
      </div>
    </div>
  )
}

export default function RightRail() {
  const { t, formatNumber } = useI18n()
  const progress = useProgress()
  const { streak, xp, shields, gems } = progress
  const rank = getRank(xp)
  const quests = getDailyQuests(progress)

  const rankPercent = rank.next
    ? ((xp - rank.current.minXp) / (rank.next.minXp - rank.current.minXp)) * 100
    : 100

  return (
    <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-80 shrink-0 flex-col gap-5 overflow-y-auto px-4 py-6 lg:flex">
      {/* Stats + rank */}
      <Card>
        <div className="grid grid-cols-2 gap-2.5">
          <StatTile icon={Flame} value={streak} label={t('stats.streak')} tone="amber" />
          <StatTile icon={Zap} value={formatNumber(xp)} label={t('stats.xp')} tone="teal" />
          <StatTile icon={Shield} value={`${shields}/${MAX_SHIELDS}`} label={t('stats.shields')} tone="red" />
          <StatTile icon={Gem} value={formatNumber(gems)} label={t('stats.gems')} tone="sky" />
        </div>
        <div className="mt-4 border-t border-slate-200 pt-3 dark:border-slate-700">
          <div className="mb-2 flex items-center justify-between text-xs font-bold">
            <span>
              {t('rail.rank')}: <span className="text-brand-dark dark:text-brand">{t(`ranks.${rank.current.id}`)}</span>
            </span>
            <span className="text-slate-500 dark:text-slate-400">
              {rank.next
                ? t('rail.rankProgress', { xp: formatNumber(xp), next: formatNumber(rank.next.minXp) })
                : t('rail.maxRank')}
            </span>
          </div>
          <ProgressBar percent={rankPercent} colorClass="bg-linear-to-r from-brand to-success" label={t('rail.rank')} />
        </div>
      </Card>

      {/* Daily quests */}
      <Part id="layout.railQuests">
      <Card>
        <h2 className="mb-3 font-display font-extrabold">{t('rail.quests')}</h2>
        <ul className="space-y-4">
          {quests.map((quest) => (
            <li key={quest.id}>
              <div className="mb-1.5 flex items-center justify-between gap-2 text-xs font-bold">
                <span>{t(`quests.${quest.id}`, { n: quest.goal })}</span>
                <span className="shrink-0 text-slate-500 dark:text-slate-400">
                  {t('rail.questProgress', { done: Math.min(quest.done, quest.goal), goal: quest.goal })}
                </span>
              </div>
              <ProgressBar
                percent={Math.min(100, (quest.done / quest.goal) * 100)}
                colorClass="bg-success"
                label={t(`quests.${quest.id}`, { n: quest.goal })}
              />
              <p className="mt-1 text-[11px] font-semibold text-sky-700 dark:text-sky-400">
                {t('rail.questReward', { n: quest.reward })}
              </p>
            </li>
          ))}
        </ul>
      </Card>
      </Part>

      {/* League: only the learner for now (no server yet, so no other players) */}
      <Part id="layout.railLeague">
      <Card>
        <h2 className="mb-3 flex items-center gap-2 font-display font-extrabold">
          <Trophy className="h-5 w-5 text-xp" aria-hidden="true" />
          {t('rail.league')}
        </h2>
        <div className="flex items-center justify-between rounded-xl border border-brand/40 bg-brand/10 px-3 py-2 text-sm font-bold text-brand-dark dark:text-brand">
          <span>1. {t('rail.you')}</span>
          <span>{formatNumber(xp)} XP</span>
        </div>
        <p className="mt-3 text-xs leading-snug text-slate-500 dark:text-slate-400">{t('rail.leagueSoon')}</p>
      </Card>
      </Part>
    </aside>
  )
}
