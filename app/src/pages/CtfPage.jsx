// /ctf  Mini-CTF Hub:
// - Official Built-in Challenges (4 difficulty tiers: Easy, Medium, Hard, Very Hard)
// - Community CTF Hub (hybrid wizard + challenge.json, dry-run proof-of-solve gate, server-side flag checks)
// - CTF Teams (max 10 members, invite codes, join requests, captain controls, deduplicated leaderboard)
// - Upgraded Sticky Decoding Toolbox
import { Flag, Globe, Search, Users } from 'lucide-react'
import { useMemo, useState } from 'react'
import { usePartOn } from '../admin/Part.jsx'
import CtfCommunityPanel from '../components/ctf/CtfCommunityPanel.jsx'
import CtfTeamsPanel from '../components/ctf/CtfTeamsPanel.jsx'
import CtfToolbox from '../components/ctf/CtfToolbox.jsx'
import OfficialChallengeCard from '../components/ctf/OfficialChallengeCard.jsx'
import { TIER_STYLE } from '../components/ctf/ctfStyles.jsx'
import { Card, PageHeader, ProgressBar, secondaryButton } from '../components/ui.jsx'
import { CTF_CATEGORIES, CTF_DIFFICULTIES } from '../data/ctf.js'
import { useCtf } from '../data/localized.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { useProgress } from '../progress.jsx'
import { CTF_TIER_POINTS } from '../shared/course.js'

export default function CtfPage() {
  const { t } = useI18n()
  const progress = useProgress()
  const partOn = usePartOn()
  const CTF = useCtf()
  const solvedIds = (progress.extras ?? []).filter((id) => id.startsWith('ctf/')).map((id) => id.slice(4))

  const [tab, setTab] = useState('official') // 'official' | 'community' | 'teams'
  const [openId, setOpenId] = useState(() => CTF.find((c) => !solvedIds.includes(c.id))?.id ?? null)
  const [query, setQuery] = useState('')
  const [tierFilter, setTierFilter] = useState('all')
  const [catFilter, setCatFilter] = useState('all')
  const [syncTick, setSyncTick] = useState(0)

  const enabledOfficial = useMemo(() => CTF.filter((c) => partOn(`ctf.c_${c.id}`)), [CTF, partOn])
  const filteredOfficial = useMemo(() => {
    const q = query.trim().toLowerCase()
    return enabledOfficial.filter((c) => {
      if (tierFilter !== 'all' && c.difficulty !== tierFilter) return false
      if (catFilter !== 'all' && c.category !== catFilter) return false
      if (q && !c.title.toLowerCase().includes(q) && !c.story.toLowerCase().includes(q)) return false
      return true
    })
  }, [enabledOfficial, query, tierFilter, catFilter])

  const totalXp = enabledOfficial.reduce((sum, c) => sum + c.points, 0)
  const earnedXp = enabledOfficial.filter((c) => solvedIds.includes(c.id)).reduce((sum, c) => sum + c.points, 0)
  const totalPts = enabledOfficial.reduce((sum, c) => sum + (c.ctfPoints ?? 100), 0)
  const earnedPts = enabledOfficial.filter((c) => solvedIds.includes(c.id)).reduce((sum, c) => sum + (c.ctfPoints ?? 100), 0)
  const solvedCount = enabledOfficial.filter((c) => solvedIds.includes(c.id)).length

  const tabs = [
    { id: 'official', label: t('ctf.tabs.official'), Icon: Flag },
    { id: 'community', label: t('ctf.tabs.community'), Icon: Globe },
    { id: 'teams', label: t('ctf.tabs.teams'), Icon: Users },
  ]

  return (
    <div className="page-grid items-start">
      <PageHeader icon={Flag} title={t('nav.ctf')} intro={t('ctf.intro')} />

      {/* Section navigation tabs */}
      <div className="flex flex-wrap gap-2 xl:col-start-1" role="tablist" aria-label={t('nav.ctf')}>
        {tabs.map(({ id, label, Icon }) => {
          const active = tab === id
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-2 rounded-xl border-[1.5px] px-4 py-2 text-sm font-extrabold transition ${
                active ? 'border-brand bg-brand text-midnight shadow-sm' : 'border-line bg-card text-muted hover:border-line-strong hover:text-ink'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
            </button>
          )
        })}
      </div>

      {/* Right sticky column: compact toolbox fits cleanly on screen with no inner scrollbar */}
      {partOn('ctf.toolbox') && (
        <div className="space-y-3 xl:sticky xl:top-[calc(var(--header-h,56px)+1rem)] xl:col-start-2 xl:row-span-5 xl:row-start-2">
          <CtfToolbox />
          <div className="rounded-2xl border border-line bg-card px-4 py-3">
            <div className="grid grid-cols-2 gap-1.5">
              {CTF_DIFFICULTIES.map((tier) => (
                <div key={tier} className={`flex items-center justify-between rounded-lg border px-2 py-1 text-[11px] font-extrabold ${TIER_STYLE[tier]}`}>
                  <span>{t(`ctf.tiers.${tier}`)}</span>
                  <span className="font-mono tabular-nums">{CTF_TIER_POINTS[tier]} pts</span>
                </div>
              ))}
            </div>
            <p className="mt-2 text-[11px] leading-snug text-muted">{t('ctf.rules')}</p>
          </div>
        </div>
      )}

      {/* TAB 1: Official Built-in Challenges */}
      {tab === 'official' && (
        <>
          <Card className="p-5 xl:col-start-1">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm font-bold">
              <span>{t('ctf.flagsFound', { n: solvedCount, total: enabledOfficial.length })}</span>
              <span className="flex items-center gap-2 tabular-nums">
                <span className="rounded-full bg-lab/15 px-2.5 py-0.5 text-xs font-extrabold text-lab">
                  {earnedPts}/{totalPts} pts
                </span>
                <span>
                  {earnedXp}/{totalXp} XP
                </span>
              </span>
            </div>
            <ProgressBar
              percent={enabledOfficial.length ? (solvedCount / enabledOfficial.length) * 100 : 0}
              colorClass="bg-lab"
              label={t('ctf.flagsFound', { n: solvedCount, total: enabledOfficial.length })}
            />

            {/* Search + Tier & Category filters */}
            <div className="mt-4 space-y-2">
              <div className="relative">
                <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-muted" aria-hidden="true" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t('ctf.searchPlaceholder')}
                  className="w-full rounded-xl border border-line-strong bg-transparent py-2 pr-3 pl-9 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={tierFilter}
                  onChange={(e) => setTierFilter(e.target.value)}
                  aria-label={t('ctf.filterTier')}
                  className="w-full min-w-0 rounded-xl border border-line-strong bg-card px-3 py-2 text-sm font-semibold"
                >
                  <option value="all">{t('ctf.allTiers')}</option>
                  {CTF_DIFFICULTIES.map((d) => (
                    <option key={d} value={d}>
                      {t(`ctf.tiers.${d}`)} ({CTF_TIER_POINTS[d]} pts)
                    </option>
                  ))}
                </select>
                <select
                  value={catFilter}
                  onChange={(e) => setCatFilter(e.target.value)}
                  aria-label={t('ctf.filterCategory')}
                  className="w-full min-w-0 rounded-xl border border-line-strong bg-card px-3 py-2 text-sm font-semibold"
                >
                  <option value="all">{t('ctf.allCategories')}</option>
                  {CTF_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {t(`ctf.categories.${c}`)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </Card>

          <div className="space-y-3 xl:col-start-1">
            {filteredOfficial.length === 0 ? (
              <Card className="p-6 text-center text-sm text-muted">{t('ctf.noMatches')}</Card>
            ) : (
              filteredOfficial.map((challenge) => (
                <OfficialChallengeCard
                  key={challenge.id}
                  challenge={challenge}
                  solved={solvedIds.includes(challenge.id)}
                  open={openId === challenge.id}
                  onToggle={() => setOpenId(openId === challenge.id ? null : challenge.id)}
                  onSolvedSync={() => setSyncTick((n) => n + 1)}
                />
              ))
            )}
          </div>

          {enabledOfficial.length > 0 && solvedCount === enabledOfficial.length && (
            <p className="rounded-xl bg-success/10 p-4 text-center font-display font-extrabold text-success-dark dark:text-success xl:col-start-1">
              {t('ctf.allDone')}
            </p>
          )}
          <p className="pb-4 text-center xl:col-start-1">
            <button type="button" className={secondaryButton} onClick={() => setOpenId(null)}>
              {t('ctf.collapse')}
            </button>
          </p>
        </>
      )}

      {/* TAB 2: Community CTF Hub */}
      {tab === 'community' && (
        <div className="xl:col-start-1">
          <CtfCommunityPanel onSolvedSync={() => setSyncTick((n) => n + 1)} />
        </div>
      )}

      {/* TAB 3: CTF Teams & Leaderboard */}
      {tab === 'teams' && (
        <div className="xl:col-start-1">
          <CtfTeamsPanel refreshSignal={syncTick} />
        </div>
      )}
    </div>
  )
}
