// CTF Teams (max 10 members), Join Requests, Captain Controls, and Deduplicated Team Leaderboard.
import { Check, Copy, Crown, KeyRound, LogOut, RefreshCw, Shield, Trash2, Trophy, UserMinus, UserPlus, Users, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../../auth/api.js'
import { useAuth } from '../../auth/AuthProvider.jsx'
import { API_ENABLED } from '../../config.js'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import { Card, ProgressBar, primaryButton, secondaryButton } from '../ui.jsx'
import { TEAM_EMBLEMS, TeamEmblem } from './ctfStyles.jsx'

export default function CtfTeamsPanel({ refreshSignal }) {
  const { t } = useI18n()
  const auth = useAuth()
  const online = API_ENABLED && auth?.status === 'authenticated' && !auth.offline

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [copiedCode, setCopiedCode] = useState(false)

  // Create team form
  const [name, setName] = useState('')
  const [tag, setTag] = useState('')
  const [emblem, setEmblem] = useState('shield')
  const [bio, setBio] = useState('')
  const [inviteCode, setInviteCode] = useState('')
  const [busy, setBusy] = useState(false)

  const formatError = useCallback(
    (err) => {
      const code = err?.message || 'generic'
      const key = `ctf.errors.${code}`
      const translated = t(key)
      return translated !== key ? translated : t('ctf.errors.generic')
    },
    [t],
  )

  const load = useCallback(async () => {
    if (!online) return
    setLoading(true)
    try {
      const res = await api('/ctf/teams')
      setData(res)
      setError('')
    } catch (err) {
      setError(formatError(err))
    } finally {
      setLoading(false)
    }
  }, [online, formatError])

  useEffect(() => {
    if (!online) return undefined
    let active = true
    api('/ctf/teams')
      .then((res) => {
        if (!active) return
        setData(res)
        setError('')
      })
      .catch((err) => {
        if (!active) return
        setError(formatError(err))
      })
    return () => {
      active = false
    }
  }, [online, refreshSignal, formatError])

  async function runAction(fn, okMessage) {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await fn()
      if (okMessage) setNotice(okMessage)
      await load()
    } catch (err) {
      setError(formatError(err))
    } finally {
      setBusy(false)
    }
  }

  function handleCreate(event) {
    event.preventDefault()
    runAction(
      async () => {
        await api('/ctf/teams', { method: 'POST', body: { name, tag, emblem, bio } })
        setName('')
        setTag('')
        setBio('')
      },
      t('ctf.teams.created'),
    )
  }

  function handleJoinCode(event) {
    event.preventDefault()
    if (!inviteCode.trim()) return
    runAction(
      async () => {
        await api('/ctf/teams/join', { method: 'POST', body: { inviteCode: inviteCode.trim() } })
        setInviteCode('')
      },
      t('ctf.teams.joined'),
    )
  }

  if (!online) {
    return (
      <Card className="p-6 text-center">
        <Users className="mx-auto h-8 w-8 text-brand" aria-hidden="true" />
        <h2 className="mt-2 font-display text-lg font-extrabold">{t('ctf.teams.title')}</h2>
        <p className="mt-1 text-sm text-muted">{t('ctf.serverRequired')}</p>
        {API_ENABLED && (
          <Link to="/login" className={`${primaryButton} mt-4 inline-flex`}>
            {t('auth.loginCta')}
          </Link>
        )}
      </Card>
    )
  }

  const myTeam = data?.myTeam
  const leaderboard = data?.leaderboard ?? []
  const myRequests = data?.myRequests ?? []
  const pendingTeamIds = new Set(myRequests.map((r) => r.teamId))

  return (
    <div className="space-y-4">
      {error && (
        <p role="alert" className="rounded-xl border border-alert/30 bg-alert/10 px-4 py-2.5 text-sm font-semibold text-alert">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="rounded-xl border border-success/30 bg-success/10 px-4 py-2.5 text-sm font-semibold text-success-dark dark:text-success">
          {notice}
        </p>
      )}

      {myTeam ? (
        <Card className="p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-brand/30 bg-brand-soft text-brand-ink">
                <TeamEmblem id={myTeam.emblem} className="h-6 w-6" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-lab/15 px-2 py-0.5 font-mono text-xs font-extrabold text-lab">[{myTeam.tag}]</span>
                  <h2 className="font-display text-xl font-extrabold">{myTeam.name}</h2>
                </div>
                {myTeam.bio && <p className="mt-0.5 text-sm text-muted">{myTeam.bio}</p>}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-extrabold text-brand-ink tabular-nums">
                {myTeam.score} pts · {t('ctf.teams.uniqueFlags', { n: myTeam.uniqueFlags })}
              </span>
              <span className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-extrabold tabular-nums">
                {t('ctf.teams.memberCap', { n: myTeam.memberCount, max: myTeam.maxMembers })}
              </span>
            </div>
          </div>

          <div className="mt-3">
            <ProgressBar
              percent={(myTeam.memberCount / myTeam.maxMembers) * 100}
              colorClass={myTeam.memberCount >= myTeam.maxMembers ? 'bg-amber-500' : 'bg-brand'}
              label={t('ctf.teams.memberCap', { n: myTeam.memberCount, max: myTeam.maxMembers })}
            />
          </div>

          {/* Invite code for Captain / Co-Leader */}
          {myTeam.inviteCode && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface p-3">
              <div className="flex items-center gap-2 text-sm">
                <KeyRound className="h-4 w-4 text-brand" aria-hidden="true" />
                <span className="font-bold">{t('ctf.teams.inviteCode')}:</span>
                <code className="rounded bg-card px-2 py-0.5 font-mono font-extrabold tracking-wider">{myTeam.inviteCode}</code>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(myTeam.inviteCode).catch(() => {})
                    setCopiedCode(true)
                    setTimeout(() => setCopiedCode(false), 1500)
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-line bg-card px-2.5 py-1 text-xs font-bold hover:border-brand"
                >
                  {copiedCode ? <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                  {copiedCode ? t('ctf.copied') : t('ctf.copy')}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => runAction(() => api(`/ctf/teams/${myTeam.id}/invite/rotate`, { method: 'POST' }), t('ctf.teams.codeRotated'))}
                  className="inline-flex items-center gap-1 rounded-lg border border-line bg-card px-2.5 py-1 text-xs font-bold hover:border-brand"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> {t('ctf.teams.rotateCode')}
                </button>
              </div>
            </div>
          )}

          {/* Member Roster */}
          <div className="mt-4">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-muted">{t('ctf.teams.roster')}</h3>
            <div className="mt-2 divide-y divide-line rounded-xl border border-line">
              {myTeam.members.map((member) => {
                const canKick =
                  !member.me &&
                  ((myTeam.myRole === 'captain' && member.role !== 'captain') || (myTeam.myRole === 'co_leader' && member.role === 'member'))
                const canPromote = myTeam.myRole === 'captain' && !member.me
                return (
                  <div key={member.userId} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-sm">
                    <div className="flex items-center gap-2">
                      {member.role === 'captain' ? (
                        <Crown className="h-4 w-4 text-xp" aria-hidden="true" />
                      ) : member.role === 'co_leader' ? (
                        <Shield className="h-4 w-4 text-brand" aria-hidden="true" />
                      ) : (
                        <Users className="h-4 w-4 text-muted" aria-hidden="true" />
                      )}
                      <span className="font-bold">
                        {member.displayName} {member.me ? `(${t('ctf.teams.you')})` : ''}
                      </span>
                      <span className="rounded-full bg-surface px-2 py-0.5 text-[11px] font-bold text-muted">
                        {t(`ctf.teams.roles.${member.role}`)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-muted tabular-nums">
                        {t('ctf.teams.memberSolves', { n: member.solvedCount })}
                      </span>
                      {canPromote && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            runAction(() =>
                              api(`/ctf/teams/${myTeam.id}/members/${member.userId}/role`, {
                                method: 'POST',
                                body: { role: member.role === 'co_leader' ? 'member' : 'co_leader' },
                              }),
                            )
                          }
                          className="rounded-lg border border-line px-2 py-1 text-xs font-bold hover:border-brand"
                        >
                          {member.role === 'co_leader' ? t('ctf.teams.demote') : t('ctf.teams.promote')}
                        </button>
                      )}
                      {canKick && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => runAction(() => api(`/ctf/teams/${myTeam.id}/members/${member.userId}`, { method: 'DELETE' }))}
                          className="inline-flex items-center gap-1 rounded-lg border border-alert/30 px-2 py-1 text-xs font-bold text-alert hover:bg-alert/10"
                        >
                          <UserMinus className="h-3.5 w-3.5" aria-hidden="true" /> {t('ctf.teams.kick')}
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Pending Join Requests (Captain / Co-Leader) */}
          {myTeam.requests.length > 0 && (
            <div className="mt-4">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-muted">
                {t('ctf.teams.pendingRequests', { n: myTeam.requests.length })}
              </h3>
              <div className="mt-2 space-y-2">
                {myTeam.requests.map((req) => (
                  <div key={req.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-sm">
                    <div>
                      <span className="font-bold">{req.displayName}</span>
                      {req.message && <p className="text-xs text-muted">{req.message}</p>}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={busy || myTeam.memberCount >= myTeam.maxMembers}
                        onClick={() =>
                          runAction(
                            () => api(`/ctf/teams/${myTeam.id}/requests/${req.id}`, { method: 'POST', body: { action: 'accept' } }),
                            t('ctf.teams.requestAccepted'),
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-success/15 px-2.5 py-1 text-xs font-extrabold text-success-dark hover:bg-success/25 disabled:opacity-40 dark:text-success"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" /> {t('ctf.teams.accept')}
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => runAction(() => api(`/ctf/teams/${myTeam.id}/requests/${req.id}`, { method: 'POST', body: { action: 'reject' } }))}
                        className="inline-flex items-center gap-1 rounded-lg bg-alert/10 px-2.5 py-1 text-xs font-extrabold text-alert hover:bg-alert/20"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" /> {t('ctf.teams.reject')}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Leave / Disband */}
          <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-line pt-3">
            <button
              type="button"
              disabled={busy}
              onClick={() => runAction(() => api(`/ctf/teams/${myTeam.id}/leave`, { method: 'POST' }), t('ctf.teams.left'))}
              className={`${secondaryButton} inline-flex items-center gap-1.5 text-xs`}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" /> {t('ctf.teams.leave')}
            </button>
            {myTeam.myRole === 'captain' && (
              <button
                type="button"
                disabled={busy}
                onClick={() => runAction(() => api(`/ctf/teams/${myTeam.id}`, { method: 'DELETE' }), t('ctf.teams.disbanded'))}
                className="inline-flex items-center gap-1.5 rounded-xl border border-alert/40 bg-alert/10 px-3 py-2 text-xs font-extrabold text-alert hover:bg-alert/20"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" /> {t('ctf.teams.disband')}
              </button>
            )}
          </div>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {/* Create Team */}
          <Card className="p-5">
            <h2 className="flex items-center gap-2 font-display text-lg font-extrabold">
              <Crown className="h-5 w-5 text-xp" aria-hidden="true" /> {t('ctf.teams.createTitle')}
            </h2>
            <p className="mt-1 text-xs text-muted">{t('ctf.teams.createHint')}</p>
            <form onSubmit={handleCreate} className="mt-3 space-y-3">
              <div className="grid gap-2 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label htmlFor="team-name" className="block text-xs font-bold text-muted">{t('ctf.teams.name')}</label>
                  <input
                    id="team-name"
                    required
                    minLength={3}
                    maxLength={36}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="ZeroDay Owls"
                    className="mt-1 w-full rounded-xl border-[1.5px] border-line-strong bg-transparent px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="team-tag" className="block text-xs font-bold text-muted">{t('ctf.teams.tag')}</label>
                  <input
                    id="team-tag"
                    required
                    minLength={2}
                    maxLength={6}
                    value={tag}
                    onChange={(e) => setTag(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                    placeholder="ZDO"
                    className="mt-1 w-full rounded-xl border-[1.5px] border-line-strong bg-transparent px-3 py-2 font-mono text-sm uppercase"
                  />
                </div>
              </div>
              <div>
                <span className="block text-xs font-bold text-muted">{t('ctf.teams.emblem')}</span>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {TEAM_EMBLEMS.map(({ id }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setEmblem(id)}
                      aria-pressed={emblem === id}
                      className={`rounded-xl border p-2 transition ${emblem === id ? 'border-brand bg-brand-soft text-brand-ink' : 'border-line bg-surface text-muted hover:border-line-strong'}`}
                    >
                      <TeamEmblem id={id} className="h-4 w-4" />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label htmlFor="team-bio" className="block text-xs font-bold text-muted">{t('ctf.teams.bio')}</label>
                <input
                  id="team-bio"
                  maxLength={240}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder={t('ctf.teams.bioPlaceholder')}
                  className="mt-1 w-full rounded-xl border-[1.5px] border-line-strong bg-transparent px-3 py-2 text-sm"
                />
              </div>
              <button type="submit" disabled={busy} className={`${primaryButton} w-full`}>
                {t('ctf.teams.createButton')}
              </button>
            </form>
          </Card>

          {/* Join by Invite Code */}
          <Card className="flex flex-col justify-between p-5">
            <div>
              <h2 className="flex items-center gap-2 font-display text-lg font-extrabold">
                <KeyRound className="h-5 w-5 text-brand" aria-hidden="true" /> {t('ctf.teams.joinTitle')}
              </h2>
              <p className="mt-1 text-xs text-muted">{t('ctf.teams.joinHint')}</p>
              <form onSubmit={handleJoinCode} className="mt-3 flex gap-2">
                <label htmlFor="team-invite-code" className="sr-only">{t('ctf.teams.inviteCode')}</label>
                <input
                  id="team-invite-code"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                  placeholder="ABCD1234"
                  maxLength={12}
                  spellCheck={false}
                  className="min-w-0 flex-1 rounded-xl border-[1.5px] border-line-strong bg-transparent px-3 py-2 font-mono text-sm uppercase tracking-wider"
                />
                <button type="submit" disabled={busy} className={primaryButton}>
                  {t('ctf.teams.joinButton')}
                </button>
              </form>
            </div>

            <div className="mt-4 rounded-xl border border-line bg-surface p-3 text-xs text-muted">
              <p className="font-bold text-ink">{t('ctf.teams.dedupRuleTitle')}</p>
              <p className="mt-1">{t('ctf.teams.dedupRuleText')}</p>
            </div>
          </Card>
        </div>
      )}

      {/* Team Leaderboard & Directory */}
      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-extrabold">
              <Trophy className="h-5 w-5 text-xp" aria-hidden="true" /> {t('ctf.teams.leaderboard')}
            </h2>
            <p className="text-xs text-muted">{t('ctf.teams.leaderboardSub')}</p>
          </div>
          {loading && <span className="text-xs text-muted">{t('ctf.loading')}</span>}
        </div>

        {leaderboard.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-line p-6 text-center text-sm text-muted">
            {t('ctf.teams.emptyLeaderboard')}
          </p>
        ) : (
          <div className="mt-3 space-y-2">
            {leaderboard.map((team) => {
              const isMine = myTeam?.id === team.id
              const isFull = team.memberCount >= team.maxMembers
              const requested = pendingTeamIds.has(team.id)
              return (
                <div
                  key={team.id}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 ${isMine ? 'border-brand/50 bg-brand-soft/40' : 'border-line bg-surface'}`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-card font-mono text-xs font-extrabold tabular-nums">
                      #{team.rank}
                    </span>
                    <TeamEmblem id={team.emblem} className="h-5 w-5 shrink-0 text-brand-ink" />
                    <div className="min-w-0">
                      <p className="truncate font-display font-extrabold">
                        <span className="mr-1.5 font-mono text-xs text-lab">[{team.tag}]</span>
                        {team.name}
                      </p>
                      <p className="text-xs text-muted">
                        {t('ctf.teams.memberCap', { n: team.memberCount, max: team.maxMembers })} · {t('ctf.teams.uniqueFlags', { n: team.uniqueFlags })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-lab/15 px-3 py-1 font-mono text-xs font-extrabold text-lab tabular-nums">
                      {team.score} pts
                    </span>
                    {!myTeam && !isFull && (
                      <button
                        type="button"
                        disabled={busy || requested}
                        onClick={() => runAction(() => api(`/ctf/teams/${team.id}/request`, { method: 'POST', body: {} }), t('ctf.teams.requestSent'))}
                        className="inline-flex items-center gap-1 rounded-lg border border-line bg-card px-2.5 py-1 text-xs font-bold hover:border-brand disabled:opacity-50"
                      >
                        <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                        {requested ? t('ctf.teams.requested') : t('ctf.teams.requestJoin')}
                      </button>
                    )}
                    {!myTeam && isFull && (
                      <span className="rounded-lg bg-amber-500/15 px-2.5 py-1 text-xs font-bold text-amber-700 dark:text-amber-300">
                        {t('ctf.teams.full')}
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </Card>
    </div>
  )
}
