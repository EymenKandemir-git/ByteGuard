// Community CTF Hub: browse, solve (server-side rate-limited & salted-hash verified),
// vote/report with auto-verification/quarantine, admin moderation, and hybrid
// Challenge Creator (Form Wizard + challenge.json import/export + mandatory dry-run gate).
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Download,
  FileJson,
  Flag,
  Lightbulb,
  Plus,
  Search,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../../auth/api.js'
import { useAuth } from '../../auth/AuthProvider.jsx'
import { API_ENABLED } from '../../config.js'
import { CTF_CATEGORIES, CTF_DIFFICULTIES } from '../../data/ctf.js'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import { useSettings } from '../../settings.jsx'
import { CTF_TIER_POINTS } from '../../shared/course.js'
import { play } from '../../sound.js'
import { Card, primaryButton, secondaryButton } from '../ui.jsx'
import { CtfArtifact, STATUS_STYLE, TIER_STYLE } from './ctfStyles.jsx'

const EMPTY_DRAFT = {
  title: '',
  category: 'crypto',
  difficulty: 'easy',
  description: '',
  artifactKind: 'text',
  artifactLabel: 'evidence.txt',
  artifactContent: '',
  artifactUrl: '',
  hint1: '',
  hint1Cost: 0,
  hint2: '',
  hint2Cost: 25,
  flag: '',
  dryRunFlag: '',
  authorWriteup: '',
}

function buildPayloadFromDraft(draft) {
  const hints = []
  if (draft.hint1.trim()) hints.push({ text: draft.hint1.trim(), cost: Number(draft.hint1Cost) || 0 })
  if (draft.hint2.trim()) hints.push({ text: draft.hint2.trim(), cost: Number(draft.hint2Cost) || 0 })
  const artifact =
    draft.artifactKind === 'url'
      ? { kind: 'url', label: draft.artifactLabel || 'target', url: draft.artifactUrl.trim(), content: draft.artifactContent.trim() }
      : { kind: draft.artifactKind, label: draft.artifactLabel || 'evidence.txt', content: draft.artifactContent }
  return {
    title: draft.title.trim(),
    category: draft.category,
    difficulty: draft.difficulty,
    description: draft.description.trim(),
    hints,
    artifact,
    flag: draft.flag.trim(),
    dryRunFlag: draft.dryRunFlag.trim(),
    authorWriteup: draft.authorWriteup.trim(),
  }
}

function CommunityCard({ item, isAdmin, open, onToggle, onChanged }) {
  const { t } = useI18n()
  const { sound } = useSettings()
  const [flag, setFlag] = useState('')
  const [message, setMessage] = useState(null)
  const [hintsShown, setHintsShown] = useState(0)
  const [showWriteup, setShowWriteup] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const [reportReason, setReportReason] = useState('')

  const paused = secondsLeft > 0
  useEffect(() => {
    if (!paused) return undefined
    const timer = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000)
    return () => clearInterval(timer)
  }, [paused])

  const hints = Array.isArray(item.hints) ? item.hints : []
  const nextHint = hints[hintsShown]

  async function submitFlag(event) {
    event.preventDefault()
    if (paused || submitting || !flag.trim()) return
    setSubmitting(true)
    setMessage(null)
    try {
      const res = await api(`/ctf/community/${item.id}/submit`, {
        method: 'POST',
        body: { flag: flag.trim(), hintsUsed: hintsShown },
      })
      if (res.correct) {
        play('complete', sound)
        setMessage({ ok: true, text: t('ctf.community.captured', { pts: res.pointsAwarded }) })
        onChanged?.()
      } else {
        play('wrong', sound)
        setMessage({ ok: false, text: res.formatOk ? t('ctf.wrong') : t('ctf.format') })
      }
    } catch (err) {
      if (err.status === 429) {
        const wait = Number(err.body?.retryAfter) || 30
        setSecondsLeft(wait)
        setMessage({ ok: false, text: t('ctf.community.rateLimited', { s: wait }) })
      } else {
        setMessage({ ok: false, text: t('ctf.errors.generic') })
      }
    } finally {
      setSubmitting(false)
    }
  }

  async function sendVote(vote) {
    try {
      await api(`/ctf/community/${item.id}/feedback`, { method: 'POST', body: { vote: item.myVote === vote ? 0 : vote } })
      onChanged?.()
    } catch (err) {
      const key = `ctf.errors.${err.message}`
      setMessage({ ok: false, text: t(key) !== key ? t(key) : t('ctf.errors.generic') })
    }
  }

  async function sendReport(event) {
    event.preventDefault()
    try {
      await api(`/ctf/community/${item.id}/feedback`, { method: 'POST', body: { reported: true, reason: reportReason } })
      setReportOpen(false)
      setReportReason('')
      onChanged?.()
    } catch {
      setMessage({ ok: false, text: t('ctf.errors.generic') })
    }
  }

  async function setStatus(status) {
    await api(`/ctf/community/${item.id}/status`, { method: 'POST', body: { status } }).catch(() => {})
    onChanged?.()
  }

  async function removeChallenge() {
    await api(`/ctf/community/${item.id}`, { method: 'DELETE' }).catch(() => {})
    onChanged?.()
  }

  return (
    <Card className={`p-0 ${item.solved ? 'border-success/50' : ''}`}>
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-center gap-3 p-4 text-left">
        {item.solved ? <CheckCircle2 className="h-6 w-6 shrink-0 text-success" aria-hidden="true" /> : <Flag className="h-6 w-6 shrink-0 text-brand" aria-hidden="true" />}
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
            <span className={`rounded-full border px-2 py-0.5 text-[11px] font-extrabold ${TIER_STYLE[item.difficulty] ?? TIER_STYLE.easy}`}>
              {t(`ctf.tiers.${item.difficulty}`)}
            </span>
            <span className={`rounded-full border px-2 py-0.5 text-[11px] font-extrabold ${STATUS_STYLE[item.status] ?? STATUS_STYLE.unverified}`}>
              {t(`ctf.community.status.${item.status}`)}
            </span>
            <span className="text-muted">{t(`ctf.categories.${item.category}`)}</span>
          </span>
          <span className="mt-0.5 block font-display text-lg font-extrabold">{item.title}</span>
          <span className="block text-xs text-muted">
            {t('ctf.community.byAuthor', { author: item.authorName })} · {t('ctf.community.solves', { n: item.solveCount })} · +{item.upvotes} / −{item.downvotes}
          </span>
        </span>
        <span className="shrink-0 rounded-full bg-lab/15 px-2.5 py-1 text-xs font-extrabold text-lab tabular-nums">{item.points} pts</span>
        <ChevronDown className={`h-5 w-5 shrink-0 transition ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>

      {open && (
        <div className="border-t border-line p-4">
          <p className="whitespace-pre-line text-sm leading-relaxed sm:text-base">{item.description}</p>
          <CtfArtifact artifact={item.artifact} />

          {item.solved ? (
            <div className="mt-4 rounded-xl bg-success/10 p-3 text-sm font-semibold text-success-dark dark:text-success">
              <CheckCircle2 className="mr-1 inline h-4 w-4" aria-hidden="true" /> {t('ctf.solved')}
            </div>
          ) : item.status === 'under_review' && !isAdmin ? (
            <p className="mt-4 rounded-xl bg-rose-500/10 p-3 text-sm font-semibold text-rose-600 dark:text-rose-300">
              {t('ctf.community.quarantinedNotice')}
            </p>
          ) : (
            <form onSubmit={submitFlag} className="mt-4 flex flex-col gap-2 sm:flex-row">
              <label htmlFor={`cflag-${item.id}`} className="sr-only">{t('ctf.flagLabel')}</label>
              <input
                id={`cflag-${item.id}`}
                value={flag}
                onChange={(e) => setFlag(e.target.value)}
                placeholder="BG{...}"
                autoComplete="off"
                spellCheck={false}
                className="min-w-0 flex-1 rounded-xl border-[1.5px] border-line-strong bg-transparent px-3 py-2.5 font-mono"
              />
              <button type="submit" disabled={paused || submitting} className={primaryButton}>
                {paused ? t('ctf.paused', { s: secondsLeft }) : t('ctf.submit')}
              </button>
            </form>
          )}

          {message && (
            <p role="status" className={`mt-2 text-sm font-semibold ${message.ok ? 'text-success-dark dark:text-success' : 'text-alert'}`}>
              {message.text}
            </p>
          )}

          {/* Progressive hints */}
          {!item.solved && hints.length > 0 && (
            <div className="mt-3 space-y-2">
              {hints.slice(0, hintsShown).map((hint, idx) => (
                <div key={idx} className="rounded-xl border border-xp/30 bg-xp/10 px-3 py-2 text-sm">
                  <span className="font-extrabold text-xp-dark dark:text-xp">{t('ctf.hintNumber', { n: idx + 1 })}: </span>
                  {hint.text}
                </div>
              ))}
              {nextHint && (
                <button
                  type="button"
                  onClick={() => setHintsShown((n) => Math.min(hints.length, n + 1))}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-xp/15 px-3 py-1.5 text-xs font-extrabold text-xp-dark hover:bg-xp/25 dark:text-xp"
                >
                  <Lightbulb className="h-4 w-4" aria-hidden="true" />
                  {nextHint.cost > 0
                    ? t('ctf.revealHintCost', { n: hintsShown + 1, total: hints.length, cost: nextHint.cost })
                    : t('ctf.revealHintFree', { n: hintsShown + 1, total: hints.length })}
                </button>
              )}
            </div>
          )}

          {/* Hidden Author Writeup (unlocked after solve, or for author/admin) */}
          {item.authorWriteup && (
            <div className="mt-3">
              <button
                type="button"
                onClick={() => setShowWriteup((v) => !v)}
                aria-expanded={showWriteup}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-extrabold hover:border-brand"
              >
                <BookOpen className="h-4 w-4 text-brand" aria-hidden="true" />
                {showWriteup ? t('ctf.hideWriteup') : t('ctf.viewWriteup')}
              </button>
              {showWriteup && (
                <div className="mt-2 whitespace-pre-line rounded-xl border border-line bg-surface p-3 text-sm leading-relaxed">
                  {item.authorWriteup}
                </div>
              )}
            </div>
          )}

          {/* Community Feedback & Admin Controls */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
            <div className="flex flex-wrap items-center gap-2">
              {(item.solved || isAdmin) && (
                <>
                  <button
                    type="button"
                    onClick={() => sendVote(1)}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold ${item.myVote === 1 ? 'border-success bg-success/15 text-success-dark dark:text-success' : 'border-line bg-surface hover:border-brand'}`}
                  >
                    <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" /> {item.upvotes}
                  </button>
                  <button
                    type="button"
                    onClick={() => sendVote(-1)}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold ${item.myVote === -1 ? 'border-alert bg-alert/10 text-alert' : 'border-line bg-surface hover:border-alert'}`}
                  >
                    <ThumbsDown className="h-3.5 w-3.5" aria-hidden="true" /> {item.downvotes}
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setReportOpen((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold ${item.myReported ? 'border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300' : 'border-line bg-surface text-muted hover:border-amber-500/40'}`}
              >
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" /> {item.myReported ? t('ctf.community.reported') : t('ctf.community.reportBroken')}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {isAdmin && item.status !== 'verified' && (
                <button
                  type="button"
                  onClick={() => setStatus('verified')}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2.5 py-1 text-xs font-extrabold text-emerald-700 hover:bg-emerald-500/25 dark:text-emerald-300"
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> {t('ctf.community.verify')}
                </button>
              )}
              {isAdmin && item.status !== 'under_review' && (
                <button
                  type="button"
                  onClick={() => setStatus('under_review')}
                  className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-2.5 py-1 text-xs font-extrabold text-amber-700 hover:bg-amber-500/25 dark:text-amber-300"
                >
                  {t('ctf.community.quarantine')}
                </button>
              )}
              {(item.isOwner || isAdmin) && (
                <button
                  type="button"
                  onClick={removeChallenge}
                  className="inline-flex items-center gap-1 rounded-lg border border-alert/30 px-2 py-1 text-xs font-bold text-alert hover:bg-alert/10"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> {t('ctf.community.delete')}
                </button>
              )}
            </div>
          </div>

          {reportOpen && (
            <form onSubmit={sendReport} className="mt-3 flex flex-col gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 sm:flex-row">
              <input
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                placeholder={t('ctf.community.reportPlaceholder')}
                maxLength={240}
                className="min-w-0 flex-1 rounded-lg border border-line bg-card px-2.5 py-1.5 text-xs"
              />
              <button type="submit" className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-amber-500">
                {t('ctf.community.sendReport')}
              </button>
            </form>
          )}
        </div>
      )}
    </Card>
  )
}

export default function CtfCommunityPanel({ onSolvedSync }) {
  const { t } = useI18n()
  const auth = useAuth()
  const online = API_ENABLED && auth?.status === 'authenticated' && !auth.offline
  const isAdmin = auth?.isAdmin

  const [challenges, setChallenges] = useState([])
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [openId, setOpenId] = useState(null)
  const [query, setQuery] = useState('')
  const [tierFilter, setTierFilter] = useState('all')
  const [catFilter, setCatFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  // Hybrid creator state (Wizard + challenge.json import/export)
  const [creatorOpen, setCreatorOpen] = useState(false)
  const [step, setStep] = useState(1)
  const [draft, setDraft] = useState(EMPTY_DRAFT)
  const [formError, setFormError] = useState('')
  const [publishing, setPublishing] = useState(false)
  const fileRef = useRef(null)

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
      const res = await api('/ctf/community')
      setChallenges(res.challenges ?? [])
      setLoadError('')
    } catch (err) {
      setLoadError(formatError(err))
    } finally {
      setLoading(false)
    }
  }, [online, formatError])

  useEffect(() => {
    if (!online) return undefined
    let active = true
    api('/ctf/community')
      .then((res) => {
        if (!active) return
        setChallenges(res.challenges ?? [])
        setLoadError('')
      })
      .catch((err) => {
        if (active) setLoadError(formatError(err))
      })
    return () => {
      active = false
    }
  }, [online, formatError])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return challenges.filter((c) => {
      if (tierFilter !== 'all' && c.difficulty !== tierFilter) return false
      if (catFilter !== 'all' && c.category !== catFilter) return false
      if (statusFilter !== 'all' && c.status !== statusFilter) return false
      if (q && !c.title.toLowerCase().includes(q) && !c.description.toLowerCase().includes(q) && !c.authorName.toLowerCase().includes(q)) return false
      return true
    })
  }, [challenges, query, tierFilter, catFilter, statusFilter])

  function importJsonFile(event) {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result))
        setDraft({
          title: String(parsed.title ?? ''),
          category: CTF_CATEGORIES.includes(parsed.category) ? parsed.category : 'crypto',
          difficulty: CTF_DIFFICULTIES.includes(parsed.difficulty) ? parsed.difficulty : 'easy',
          description: String(parsed.description ?? ''),
          artifactKind: ['text', 'code', 'url'].includes(parsed.artifact?.kind) ? parsed.artifact.kind : 'text',
          artifactLabel: String(parsed.artifact?.label ?? 'evidence.txt'),
          artifactContent: String(parsed.artifact?.content ?? parsed.artifact?.text ?? ''),
          artifactUrl: String(parsed.artifact?.url ?? ''),
          hint1: String(parsed.hints?.[0]?.text ?? parsed.hints?.[0] ?? ''),
          hint1Cost: Number(parsed.hints?.[0]?.cost ?? 0) || 0,
          hint2: String(parsed.hints?.[1]?.text ?? parsed.hints?.[1] ?? ''),
          hint2Cost: Number(parsed.hints?.[1]?.cost ?? 25) || 0,
          flag: String(parsed.flag ?? ''),
          dryRunFlag: '',
          authorWriteup: String(parsed.authorWriteup ?? ''),
        })
        setFormError('')
      } catch {
        setFormError(t('ctf.community.invalidJson'))
      }
    }
    reader.readAsText(file)
    event.target.value = ''
  }

  function exportJsonTemplate() {
    const payload = buildPayloadFromDraft(draft)
    const { dryRunFlag: _omit, ...template } = payload
    const blob = new Blob([JSON.stringify(template, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${(template.title || 'challenge').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.challenge.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  async function publishChallenge(event) {
    event.preventDefault()
    setFormError('')
    setPublishing(true)
    try {
      const payload = buildPayloadFromDraft(draft)
      await api('/ctf/community', { method: 'POST', body: payload })
      setDraft(EMPTY_DRAFT)
      setStep(1)
      setCreatorOpen(false)
      await load()
    } catch (err) {
      const key = `ctf.errors.${err.message}`
      setFormError(t(key) !== key ? t(key) : t('ctf.errors.generic'))
    } finally {
      setPublishing(false)
    }
  }

  if (!online) {
    return (
      <Card className="p-6 text-center">
        <FileJson className="mx-auto h-8 w-8 text-brand" aria-hidden="true" />
        <h2 className="mt-2 font-display text-lg font-extrabold">{t('ctf.community.title')}</h2>
        <p className="mt-1 text-sm text-muted">{t('ctf.serverRequired')}</p>
        {API_ENABLED && (
          <Link to="/login" className={`${primaryButton} mt-4 inline-flex`}>
            {t('auth.loginCta')}
          </Link>
        )}
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {loadError && (
        <p role="alert" className="rounded-xl border border-alert/30 bg-alert/10 px-4 py-2.5 text-sm font-semibold text-alert">
          {loadError}
        </p>
      )}
      {/* Header + Create Button */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-extrabold">{t('ctf.community.title')}</h2>
            <p className="text-xs text-muted">{t('ctf.community.subtitle')}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setCreatorOpen((v) => !v)
              setFormError('')
            }}
            className={`${primaryButton} inline-flex items-center gap-1.5 text-sm`}
          >
            {creatorOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
            {creatorOpen ? t('ctf.community.closeCreator') : t('ctf.community.createChallenge')}
          </button>
        </div>

        {/* Search & Filters */}
        <div className="mt-3 space-y-2">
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
                <option key={d} value={d}>{t(`ctf.tiers.${d}`)}</option>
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
                <option key={c} value={c}>{t(`ctf.categories.${c}`)}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {['all', 'verified', 'unverified', ...(isAdmin ? ['under_review'] : [])].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3 py-1 text-xs font-extrabold transition ${statusFilter === st ? 'bg-brand text-midnight' : 'bg-surface text-muted hover:text-ink'}`}
            >
              {st === 'all' ? t('ctf.community.allStatuses') : t(`ctf.community.status.${st}`)}
            </button>
          ))}
        </div>
      </Card>

      {/* Hybrid Creator: Multi-Step Form Wizard + challenge.json Import/Export */}
      {creatorOpen && (
        <Card className="border-brand/40 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
            <div>
              <h3 className="font-display text-base font-extrabold">{t('ctf.community.wizardTitle')}</h3>
              <p className="text-xs text-muted">{t('ctf.community.wizardStep', { n: step, total: 3 })}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input ref={fileRef} type="file" accept=".json,application/json" onChange={importJsonFile} className="hidden" />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-bold hover:border-brand"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" /> {t('ctf.community.importJson')}
              </button>
              <button
                type="button"
                onClick={exportJsonTemplate}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-bold hover:border-brand"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" /> {t('ctf.community.exportJson')}
              </button>
            </div>
          </div>

          <form onSubmit={publishChallenge} className="mt-4 space-y-4">
            {step === 1 && (
              <div className="space-y-3">
                <div>
                  <label htmlFor="cc-title" className="block text-xs font-bold text-muted">{t('ctf.community.fields.title')}</label>
                  <input
                    id="cc-title"
                    required
                    minLength={3}
                    maxLength={80}
                    value={draft.title}
                    onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
                    placeholder="Hidden Header Leak"
                    className="mt-1 w-full rounded-xl border-[1.5px] border-line-strong bg-transparent px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="cc-cat" className="block text-xs font-bold text-muted">{t('ctf.community.fields.category')}</label>
                    <select
                      id="cc-cat"
                      value={draft.category}
                      onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value }))}
                      className="mt-1 w-full rounded-xl border-[1.5px] border-line-strong bg-card px-3 py-2 text-sm"
                    >
                      {CTF_CATEGORIES.map((c) => (
                        <option key={c} value={c}>{t(`ctf.categories.${c}`)}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="cc-diff" className="block text-xs font-bold text-muted">{t('ctf.community.fields.difficulty')}</label>
                    <select
                      id="cc-diff"
                      value={draft.difficulty}
                      onChange={(e) => setDraft((d) => ({ ...d, difficulty: e.target.value }))}
                      className="mt-1 w-full rounded-xl border-[1.5px] border-line-strong bg-card px-3 py-2 text-sm"
                    >
                      {CTF_DIFFICULTIES.map((d) => (
                        <option key={d} value={d}>
                          {t(`ctf.tiers.${d}`)} ({CTF_TIER_POINTS[d]} pts)
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="cc-desc" className="block text-xs font-bold text-muted">{t('ctf.community.fields.description')}</label>
                  <textarea
                    id="cc-desc"
                    required
                    minLength={15}
                    rows={3}
                    value={draft.description}
                    onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
                    placeholder={t('ctf.community.fields.descriptionPlaceholder')}
                    className="mt-1 w-full rounded-xl border-[1.5px] border-line-strong bg-transparent p-3 text-sm"
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="cc-art-kind" className="block text-xs font-bold text-muted">{t('ctf.community.fields.artifactKind')}</label>
                    <select
                      id="cc-art-kind"
                      value={draft.artifactKind}
                      onChange={(e) => setDraft((d) => ({ ...d, artifactKind: e.target.value }))}
                      className="mt-1 w-full rounded-xl border-[1.5px] border-line-strong bg-card px-3 py-2 text-sm"
                    >
                      <option value="text">{t('ctf.community.fields.kindText')}</option>
                      <option value="code">{t('ctf.community.fields.kindCode')}</option>
                      <option value="url">{t('ctf.community.fields.kindUrl')}</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="cc-art-label" className="block text-xs font-bold text-muted">{t('ctf.community.fields.artifactLabel')}</label>
                    <input
                      id="cc-art-label"
                      value={draft.artifactLabel}
                      onChange={(e) => setDraft((d) => ({ ...d, artifactLabel: e.target.value }))}
                      placeholder="capture.txt"
                      className="mt-1 w-full rounded-xl border-[1.5px] border-line-strong bg-transparent px-3 py-2 font-mono text-sm"
                    />
                  </div>
                </div>

                {draft.artifactKind === 'url' && (
                  <div>
                    <label htmlFor="cc-art-url" className="block text-xs font-bold text-muted">HTTPS URL</label>
                    <input
                      id="cc-art-url"
                      type="url"
                      value={draft.artifactUrl}
                      onChange={(e) => setDraft((d) => ({ ...d, artifactUrl: e.target.value }))}
                      placeholder="https://example.com/challenge"
                      className="mt-1 w-full rounded-xl border-[1.5px] border-line-strong bg-transparent px-3 py-2 font-mono text-sm"
                    />
                  </div>
                )}

                <div>
                  <label htmlFor="cc-art-content" className="block text-xs font-bold text-muted">{t('ctf.community.fields.artifactContent')}</label>
                  <textarea
                    id="cc-art-content"
                    rows={4}
                    spellCheck={false}
                    value={draft.artifactContent}
                    onChange={(e) => setDraft((d) => ({ ...d, artifactContent: e.target.value }))}
                    className="mt-1 w-full rounded-xl border-[1.5px] border-line-strong bg-transparent p-3 font-mono text-xs sm:text-sm"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="cc-h1" className="block text-xs font-bold text-muted">{t('ctf.community.fields.hint1Opt')}</label>
                    <input
                      id="cc-h1"
                      value={draft.hint1}
                      onChange={(e) => setDraft((d) => ({ ...d, hint1: e.target.value }))}
                      className="mt-1 w-full rounded-xl border-[1.5px] border-line-strong bg-transparent px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="cc-h2" className="block text-xs font-bold text-muted">{t('ctf.community.fields.hint2Opt')}</label>
                    <input
                      id="cc-h2"
                      value={draft.hint2}
                      onChange={(e) => setDraft((d) => ({ ...d, hint2: e.target.value }))}
                      className="mt-1 w-full rounded-xl border-[1.5px] border-line-strong bg-transparent px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-3">
                <div className="rounded-xl border border-brand/30 bg-brand-soft/40 p-3 text-xs">
                  <p className="font-extrabold text-brand-ink">{t('ctf.community.proofGateTitle')}</p>
                  <p className="mt-0.5 text-muted">{t('ctf.community.proofGateHint')}</p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="cc-flag" className="block text-xs font-bold text-muted">{t('ctf.community.fields.flag')}</label>
                    <input
                      id="cc-flag"
                      required
                      spellCheck={false}
                      value={draft.flag}
                      onChange={(e) => setDraft((d) => ({ ...d, flag: e.target.value }))}
                      placeholder="BG{my_secret_flag}"
                      className="mt-1 w-full rounded-xl border-[1.5px] border-line-strong bg-transparent px-3 py-2 font-mono text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="cc-dryrun" className="block text-xs font-bold text-muted">{t('ctf.community.fields.dryRun')}</label>
                    <input
                      id="cc-dryrun"
                      required
                      spellCheck={false}
                      value={draft.dryRunFlag}
                      onChange={(e) => setDraft((d) => ({ ...d, dryRunFlag: e.target.value }))}
                      placeholder="BG{my_secret_flag}"
                      className="mt-1 w-full rounded-xl border-[1.5px] border-line-strong bg-transparent px-3 py-2 font-mono text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="cc-writeup" className="block text-xs font-bold text-muted">{t('ctf.community.fields.writeup')}</label>
                  <textarea
                    id="cc-writeup"
                    required
                    minLength={20}
                    rows={4}
                    value={draft.authorWriteup}
                    onChange={(e) => setDraft((d) => ({ ...d, authorWriteup: e.target.value }))}
                    placeholder={t('ctf.community.fields.writeupPlaceholder')}
                    className="mt-1 w-full rounded-xl border-[1.5px] border-line-strong bg-transparent p-3 text-sm"
                  />
                </div>
              </div>
            )}

            {formError && (
              <p role="alert" className="text-sm font-semibold text-alert">
                {formError}
              </p>
            )}

            <div className="flex items-center justify-between gap-2 pt-2">
              {step > 1 ? (
                <button type="button" onClick={() => setStep((s) => s - 1)} className={secondaryButton}>
                  {t('ctf.community.back')}
                </button>
              ) : (
                <span />
              )}
              {step < 3 ? (
                <button type="button" onClick={() => setStep((s) => s + 1)} className={primaryButton}>
                  {t('ctf.community.next')}
                </button>
              ) : (
                <button type="submit" disabled={publishing} className={primaryButton}>
                  {publishing ? t('ctf.community.publishing') : t('ctf.community.publish')}
                </button>
              )}
            </div>
          </form>
        </Card>
      )}

      {/* Community Challenge List */}
      {loading && challenges.length === 0 ? (
        <Card className="p-6 text-center text-sm text-muted">{t('ctf.loading')}</Card>
      ) : filtered.length === 0 ? (
        <Card className="p-6 text-center text-sm text-muted">{t('ctf.community.empty')}</Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <CommunityCard
              key={item.id}
              item={item}
              isAdmin={isAdmin}
              open={openId === item.id}
              onToggle={() => setOpenId(openId === item.id ? null : item.id)}
              onChanged={() => {
                load()
                onSolvedSync?.()
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
}
