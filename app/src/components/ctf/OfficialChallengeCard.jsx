// One official built-in CTF challenge card with 4-tier difficulty badge,
// progressive hints, post-solve walkthrough, and optional team solve sync.
import { BookOpen, CheckCircle2, ChevronDown, Flag, Lightbulb } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '../../auth/api.js'
import { useAuth } from '../../auth/AuthProvider.jsx'
import { sha256 } from '../../data/ctf.js'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import { useProgress } from '../../progress.jsx'
import { useSettings } from '../../settings.jsx'
import { play } from '../../sound.js'
import { Card, primaryButton } from '../ui.jsx'
import { CtfArtifact, TIER_STYLE } from './ctfStyles.jsx'

const MAX_TRIES = 5
const PAUSE_SECONDS = 15

export default function OfficialChallengeCard({ challenge, solved, open, onToggle, onSolvedSync }) {
  const { t } = useI18n()
  const progress = useProgress()
  const auth = useAuth()
  const { sound } = useSettings()
  const [flag, setFlag] = useState('')
  const [message, setMessage] = useState(null)
  const [hintsShown, setHintsShown] = useState(0)
  const [showWriteup, setShowWriteup] = useState(false)
  const [tries, setTries] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(0)

  const hints = Array.isArray(challenge.hints) && challenge.hints.length > 0 ? challenge.hints : challenge.hint ? [{ text: challenge.hint, cost: 0 }] : []
  const nextHint = hints[hintsShown]
  const totalHintPenalty = hints.slice(0, hintsShown).reduce((sum, h) => sum + (Number(h.cost) || 0), 0)
  const paused = secondsLeft > 0

  useEffect(() => {
    if (!paused) return undefined
    const timer = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000)
    return () => clearInterval(timer)
  }, [paused])

  async function submit(event) {
    event.preventDefault()
    if (paused || !flag.trim()) return
    const hash = await sha256(flag.trim().toLowerCase())
    if (hash === challenge.flagHash) {
      play('complete', sound)
      const summary = progress.finishStep({ key: null, type: 'ctf', extra: `ctf/${challenge.id}`, xp: challenge.points, perfect: false })
      setMessage({ ok: true, text: t('ctf.correct', { xp: summary.xpGained }) })
      if (auth?.status === 'authenticated' && !auth.offline) {
        api(`/ctf/official/${encodeURIComponent(challenge.id)}/solve`, {
          method: 'POST',
          body: { hintsUsed: hintsShown, hintPenalty: totalHintPenalty },
        })
          .then(() => onSolvedSync?.())
          .catch(() => {})
      }
      return
    }
    play('wrong', sound)
    const next = tries + 1
    setTries(next)
    if (next % MAX_TRIES === 0) setSecondsLeft(PAUSE_SECONDS)
    setMessage({ ok: false, text: /^bg\{.+\}$/i.test(flag.trim()) ? t('ctf.wrong') : t('ctf.format') })
  }

  const tier = challenge.difficulty ?? 'easy'
  const ctfPoints = challenge.ctfPoints ?? 100

  return (
    <Card className={`p-0 ${solved ? 'border-success/50' : ''}`}>
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-center gap-3 p-4 text-left">
        {solved ? <CheckCircle2 className="h-6 w-6 shrink-0 text-success" aria-hidden="true" /> : <Flag className="h-6 w-6 shrink-0 text-lab" aria-hidden="true" />}
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
            <span className={`rounded-full border px-2 py-0.5 text-[11px] font-extrabold ${TIER_STYLE[tier] ?? TIER_STYLE.easy}`}>
              {t(`ctf.tiers.${tier}`)}
            </span>
            <span className="text-muted">{t(`ctf.categories.${challenge.category}`)}</span>
          </span>
          <span className="mt-0.5 block font-display text-lg font-extrabold">{challenge.title}</span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1 sm:flex-row sm:items-center">
          <span className="rounded-full bg-lab/15 px-2.5 py-0.5 text-xs font-extrabold text-lab tabular-nums">{ctfPoints} pts</span>
          <span className="rounded-full bg-xp/15 px-2.5 py-0.5 text-xs font-extrabold text-xp-dark tabular-nums dark:text-xp">+{challenge.points} XP</span>
        </span>
        <ChevronDown className={`h-5 w-5 shrink-0 transition ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        <span className="sr-only">{solved ? t('learn.status.done') : ''}</span>
      </button>

      {open && (
        <div className="border-t border-slate-200 p-4 dark:border-line">
          <p className="text-sm leading-relaxed sm:text-base">{challenge.story}</p>
          <CtfArtifact artifact={challenge.artifact} />

          {solved ? (
            <div className="mt-4 space-y-3">
              <p className="rounded-xl bg-success/10 p-3 text-sm font-semibold text-success-dark dark:text-success">
                <CheckCircle2 className="mr-1 inline h-4 w-4" aria-hidden="true" /> {t('ctf.solved')} {challenge.lesson}
              </p>
              {challenge.writeup && (
                <div>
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
                    <div className="mt-2 rounded-xl border border-line bg-surface p-3 text-sm leading-relaxed whitespace-pre-line">
                      {challenge.writeup}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={submit} className="mt-4 flex flex-col gap-2 sm:flex-row">
              <label htmlFor={`flag-${challenge.id}`} className="sr-only">{t('ctf.flagLabel')}</label>
              <input
                id={`flag-${challenge.id}`}
                value={flag}
                onChange={(e) => setFlag(e.target.value)}
                placeholder="BG{...}"
                autoComplete="off"
                spellCheck={false}
                className="min-w-0 flex-1 rounded-xl border-[1.5px] border-slate-300 bg-transparent px-3 py-2.5 font-mono dark:border-line-strong"
              />
              <button type="submit" disabled={paused} className={primaryButton}>
                {paused ? t('ctf.paused', { s: secondsLeft }) : t('ctf.submit')}
              </button>
            </form>
          )}

          {message && (message.ok || !solved) && (
            <p role="status" className={`mt-2 text-sm font-semibold ${message.ok ? 'text-success-dark dark:text-success' : 'text-alert'}`}>
              {message.text}
            </p>
          )}

          {!solved && hints.length > 0 && (
            <div className="mt-3 space-y-2">
              {hints.slice(0, hintsShown).map((hint, idx) => (
                <div key={idx} className="rounded-xl border border-xp/30 bg-xp/10 px-3 py-2 text-sm">
                  <span className="font-extrabold text-xp-dark dark:text-xp">
                    {t('ctf.hintNumber', { n: idx + 1 })}:{' '}
                  </span>
                  <span>{hint.text}</span>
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
        </div>
      )}
    </Card>
  )
}
