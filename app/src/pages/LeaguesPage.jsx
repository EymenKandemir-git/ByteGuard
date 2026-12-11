// /leagues  this week's league, Red vs Blue, and the daily and weekly quests.
import { Check, Gem, Trophy } from 'lucide-react'
import { Part } from '../admin/Part.jsx'
import LeagueCard from '../components/LeagueCard.jsx'
import TeamsCard from '../components/TeamsCard.jsx'
import { Card, PageHeader, ProgressBar } from '../components/ui.jsx'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { getDailyQuests, getWeeklyQuests, useProgress } from '../progress.jsx'

export default function LeaguesPage() {
  const { t } = useI18n()
  const progress = useProgress()
  const quests = getDailyQuests(progress)
  const weeklyQuests = getWeeklyQuests(progress)

  return (
    <div className="page-grid">
      <PageHeader icon={Trophy} title={t('nav.leagues')} intro={t('leagues.intro')} />

      <Part id="leagues.league">
        <LeagueCard />
      </Part>

      <Part id="leagues.teams">
        <TeamsCard />
      </Part>

      <Part id="leagues.quests">
      <Card className="p-5">
        <h2 className="font-display text-lg font-extrabold">{t('leagues.questsTitle')}</h2>
        <ul className="mt-4 space-y-5">
          {quests.map((quest) => {
            const claimed = progress.day.claimed.includes(quest.id)
            return (
              <li key={quest.id}>
                <div className="mb-1.5 flex items-center justify-between gap-2 text-sm font-bold">
                  <span>{t(`quests.${quest.id}`, { n: quest.goal })}</span>
                  <span className="shrink-0 text-muted">
                    {t('rail.questProgress', { done: Math.min(quest.done, quest.goal), goal: quest.goal })}
                  </span>
                </div>
                <ProgressBar percent={Math.min(100, (quest.done / quest.goal) * 100)} label={t(`quests.${quest.id}`, { n: quest.goal })} />
                <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-sky-700 dark:text-sky-400">
                  {claimed ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" /> {t('leagues.claimed')}
                    </>
                  ) : (
                    <>
                      <Gem className="h-3.5 w-3.5" aria-hidden="true" /> {t('rail.questReward', { n: quest.reward })}
                    </>
                  )}
                </p>
              </li>
            )
          })}
        </ul>
        <p className="mt-5 text-xs text-muted">{t('leagues.resetNote')}</p>
      </Card>
      </Part>

      <Part id="leagues.weekly">
      <Card className="p-5">
        <h2 className="font-display text-lg font-extrabold">{t('leagues.weeklyTitle')}</h2>
        <ul className="mt-4 space-y-5">
          {weeklyQuests.map((quest) => {
            const claimed = (progress.week.claimed ?? []).includes(quest.id)
            return (
              <li key={quest.id}>
                <div className="mb-1.5 flex items-center justify-between gap-2 text-sm font-bold">
                  <span>{t(`quests.${quest.id}`, { n: quest.goal })}</span>
                  <span className="shrink-0 text-muted">
                    {t('rail.questProgress', { done: Math.min(quest.done, quest.goal), goal: quest.goal })}
                  </span>
                </div>
                <ProgressBar percent={Math.min(100, (quest.done / quest.goal) * 100)} label={t(`quests.${quest.id}`, { n: quest.goal })} />
                <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-sky-700 dark:text-sky-400">
                  {claimed ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" /> {t('leagues.claimed')}
                    </>
                  ) : (
                    <>
                      <Gem className="h-3.5 w-3.5" aria-hidden="true" /> {t('rail.questReward', { n: quest.reward })}
                    </>
                  )}
                </p>
              </li>
            )
          })}
        </ul>
        <p className="mt-5 text-xs text-muted">{t('leagues.weeklyNote')}</p>
      </Card>
      </Part>
    </div>
  )
}
