// Extra Lab: Live Password & Hash Cracker Arena (Entropy + scrypt Visualizer).
// 100% client-side — never stores or sends any typed sample password.
import { AlertTriangle, CheckCircle2, Circle, Cpu, KeyRound, ShieldCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import { useProgress } from '../../progress.jsx'
import { useSettings } from '../../settings.jsx'
import { sha256 } from '../../shared/sha256.js'
import { play } from '../../sound.js'
import { FinishScreen, TopBar } from '../lesson/LessonPlayer.jsx'
import { primaryButton } from '../ui.jsx'

const COMMON = new Set([
  '123456', '12345678', '123456789', 'password', 'password123', 'qwerty', 'abc123',
  'admin', 'letmein', 'welcome', 'monkey', 'dragon', 'football', 'iloveyou', '111111',
  '000000', 'passw0rd', 'sunshine', 'princess', 'byteguard', 'cyber123', 'test1234',
])

const ALGOS = [
  { id: 'md5', rate: 1e11, tone: 'bg-alert' },
  { id: 'sha256', rate: 2e10, tone: 'bg-xp' },
  { id: 'scrypt', rate: 5e4, tone: 'bg-success' },
]

function analyze(pw) {
  if (!pw) return { bits: 0, common: false, level: 'weak' }
  const lower = pw.toLowerCase().trim()
  const common = COMMON.has(lower)
  let pool = 0
  if (/[a-z]/.test(pw)) pool += 26
  if (/[A-Z]/.test(pw)) pool += 26
  if (/[0-9]/.test(pw)) pool += 10
  if (/[^a-zA-Z0-9]/.test(pw)) pool += 33
  const rawBits = pool > 0 ? Math.round(pw.length * Math.log2(pool)) : 0
  const bits = common ? Math.min(rawBits, 14) : rawBits
  const level = bits < 35 ? 'weak' : bits < 55 ? 'fair' : bits < 75 ? 'strong' : 'fortress'
  return { bits, common, level }
}

function formatCrackTime(bits, rate, common) {
  if (!bits) return '—'
  if (common) return '< 1 ms'
  // Average guesses = 2^(bits - 1)
  const seconds = 2 ** Math.max(0, bits - 1) / rate
  if (seconds < 0.001) return '< 1 ms'
  if (seconds < 1) return `${Math.round(seconds * 1000)} ms`
  if (seconds < 60) return `${seconds.toFixed(1)} s`
  const mins = seconds / 60
  if (mins < 60) return `${mins.toFixed(1)} min`
  const hrs = mins / 60
  if (hrs < 24) return `${hrs.toFixed(1)} h`
  const days = hrs / 24
  if (days < 365) return `${Math.round(days)} d`
  const years = days / 365.25
  if (years < 1000) return `${Math.round(years)} yr`
  if (years < 1e6) return `${(years / 1000).toFixed(1)}K yr`
  if (years < 1e9) return `${(years / 1e6).toFixed(1)}M yr`
  return '> 1B yr'
}

function shuffledOrder(length) {
  const arr = Array.from({ length }, (_, i) => i)
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export default function CrackerLab({ finish, exitTo }) {
  const { t } = useI18n()
  const navigate = useNavigate()
  const progress = useProgress()
  const { sound } = useSettings()

  const [sample, setSample] = useState('')
  const [digest, setDigest] = useState('')
  const [didWeak, setDidWeak] = useState(false)
  const [didStrong, setDidStrong] = useState(false)
  const [quizOrder] = useState(() => shuffledOrder(3))
  const [quizPicked, setQuizPicked] = useState(null)
  const [quizDone, setQuizDone] = useState(false)
  const [mistakes, setMistakes] = useState(0)
  const [summary, setSummary] = useState(null)

  const info = analyze(sample)

  useEffect(() => {
    let active = true
    if (!sample) {
      return () => {
        active = false
      }
    }
    sha256(sample).then((h) => active && setDigest(h))
    return () => {
      active = false
    }
  }, [sample])

  function onType(value) {
    setSample(value)
    if (!value) setDigest('')
    const next = analyze(value)
    if (value.length >= 4 && next.bits < 35 && !didWeak) {
      setDidWeak(true)
      play('correct', sound)
    }
    if (next.bits >= 65 && !next.common && !didStrong) {
      setDidStrong(true)
      play('correct', sound)
    }
  }

  function answerQuiz(optionIndex) {
    if (quizDone) return
    setQuizPicked(optionIndex)
    if (optionIndex === 0) {
      setQuizDone(true)
      play('correct', sound)
    } else {
      setMistakes((n) => n + 1)
      play('wrong', sound)
    }
  }

  const missionsDone = (didWeak ? 1 : 0) + (didStrong ? 1 : 0) + (quizDone ? 1 : 0)
  const allDone = missionsDone === 3

  function complete() {
    setSummary(progress.finishStep({ ...finish, perfect: mistakes === 0 }))
  }

  function quit() {
    if (missionsDone === 0 || window.confirm(t('lesson.quitConfirm'))) navigate(exitTo)
  }

  if (summary) {
    return <FinishScreen summary={summary} accuracy={Math.round((3 / (3 + mistakes)) * 100)} perfect={mistakes === 0} practice={false} exitTo={exitTo} />
  }

  const strengthColor =
    info.level === 'weak' ? 'bg-alert' : info.level === 'fair' ? 'bg-xp' : info.level === 'strong' ? 'bg-brand' : 'bg-success'
  const options = t('crackerLab.quizOptions')

  return (
    <div className="flex min-h-screen flex-col bg-page text-ink">
      <TopBar percent={(missionsDone / 3) * 100} practice onQuit={quit} />

      <main id="main" className="mx-auto grid w-full max-w-6xl flex-1 gap-5 px-4 pb-28 pt-6 lg:grid-cols-[20rem_1fr]">
        {/* Left: Mission & Checklist */}
        <div className="space-y-4">
          <section className="rounded-2xl border-b-4 border-lab-dark bg-linear-to-br from-lab-dark to-lab p-5 text-white shadow-md">
            <p className="font-mono text-xs font-bold opacity-90">{t('crackerLab.title')}</p>
            <h1 className="mt-1 font-display text-xl font-extrabold">{t('crackerLab.mission')}</h1>
            <p className="mt-2 text-sm leading-relaxed opacity-95">{t('crackerLab.goal')}</p>
          </section>

          <section className="rounded-2xl border-[1.5px] border-line bg-card p-4">
            <h2 className="font-display font-extrabold">{t('crackerLab.missionsTitle')}</h2>
            <ul className="mt-3 space-y-2.5 text-sm">
              {[
                ['weak', didWeak],
                ['strong', didStrong],
                ['quiz', quizDone],
              ].map(([id, done]) => (
                <li key={id} className={`flex items-start gap-2 ${done ? 'text-success-dark dark:text-success' : ''}`}>
                  {done ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> : <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden="true" />}
                  <span>{t(`crackerLab.missions.${id}`)}</span>
                </li>
              ))}
            </ul>
          </section>

          <p className="flex items-start gap-2 rounded-xl bg-xp/15 px-3 py-2 text-xs font-semibold text-xp-dark dark:text-xp">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {t('crackerLab.neverSent')}
          </p>
        </div>

        {/* Right: Interactive Entropy & GPU Cracker Visualizer */}
        <div className="space-y-4">
          <section className="rounded-2xl border-[1.5px] border-line bg-card p-5">
            <label className="block text-sm font-bold">
              <span className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-brand-ink" aria-hidden="true" /> {t('crackerLab.inputLabel')}
              </span>
              <input
                type="text"
                value={sample}
                onChange={(e) => onType(e.target.value)}
                autoComplete="off"
                spellCheck={false}
                placeholder={t('crackerLab.inputPlaceholder')}
                className="mt-2 w-full rounded-xl border-[1.5px] border-line-strong bg-page px-4 py-3 font-mono text-base font-bold text-ink outline-none focus:border-brand"
              />
            </label>

            {/* Quick sample chips */}
            {!finish.challenge && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {['password123', 'Summer2026!', 'correct-horse-battery-staple', 't9!K#v4mP$2qX8zR'].map((ex) => (
                  <button
                    key={ex}
                    type="button"
                    onClick={() => onType(ex)}
                    className="rounded-lg border border-line bg-soft px-2.5 py-1 font-mono text-xs font-semibold text-ink hover:border-brand"
                  >
                    {ex}
                  </button>
                ))}
              </div>
            )}

            {/* Entropy meter */}
            <div className="mt-4">
              <div className="flex items-center justify-between text-sm font-bold">
                <span>
                  {t('crackerLab.entropy')}: <span className="font-mono text-brand-ink">{t('crackerLab.bits', { n: info.bits })}</span>
                </span>
                <span>{sample ? t(`crackerLab.strength.${info.level}`) : '—'}</span>
              </div>
              <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-soft">
                <div className={`h-full transition-all duration-300 ${strengthColor}`} style={{ width: `${Math.min(100, (info.bits / 90) * 100)}%` }} />
              </div>
              {info.common && (
                <p className="mt-2 flex items-center gap-1.5 rounded-xl bg-alert/10 px-3 py-2 text-xs font-bold text-alert">
                  <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" /> {t('crackerLab.commonWarning')}
                </p>
              )}
            </div>

            {/* Live SHA-256 preview */}
            {digest && (
              <div className="mt-4 rounded-xl border border-line bg-page p-3">
                <p className="text-xs font-bold text-muted">{t('crackerLab.liveHash')}</p>
                <code className="mt-1 block break-all font-mono text-xs text-brand-ink">{digest}</code>
              </div>
            )}
          </section>

          {/* GPU Crack Time Comparison */}
          <section className="rounded-2xl border-[1.5px] border-line bg-card p-5">
            <h2 className="flex items-center gap-2 font-display text-base font-extrabold">
              <Cpu className="h-5 w-5 text-brand-ink" aria-hidden="true" /> {t('crackerLab.crackTitle')}
            </h2>
            <div className="mt-4 space-y-3">
              {ALGOS.map((algo) => {
                const label = formatCrackTime(info.bits, algo.rate, info.common)
                const logScore = !info.bits || info.common ? 2 : Math.min(100, Math.max(4, (Math.log10(Math.max(1e-3, 2 ** Math.max(0, info.bits - 1) / algo.rate)) + 3) * 7))
                return (
                  <div key={algo.id} className="rounded-xl border border-line bg-page p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <span className="font-bold">{t(`crackerLab.algos.${algo.id}`)}</span>
                      <span className="font-mono text-sm font-extrabold text-brand-ink">{label}</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-soft">
                      <div className={`h-full transition-all duration-300 ${algo.tone}`} style={{ width: `${logScore}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          {/* Final defense check */}
          <section className="rounded-2xl border-[1.5px] border-line bg-card p-5">
            <h2 className="font-display text-base font-extrabold">{t('crackerLab.quizTitle')}</h2>
            <div className="mt-3 grid gap-2" role="radiogroup">
              {quizOrder.map((idx) => {
                const picked = quizPicked === idx
                return (
                  <button
                    key={idx}
                    type="button"
                    role="radio"
                    aria-checked={picked}
                    disabled={quizDone}
                    onClick={() => answerQuiz(idx)}
                    className={`rounded-xl border-[1.5px] px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                      picked && idx === 0
                        ? 'border-success bg-success/10 text-success-dark dark:text-success'
                        : picked && idx !== 0
                          ? 'animate-shake border-alert bg-alert/10 text-alert'
                          : 'border-line-strong hover:border-brand'
                    }`}
                  >
                    {Array.isArray(options) ? options[idx] : ''}
                  </button>
                )
              })}
            </div>
            {quizPicked !== null && !quizDone && !finish.challenge && <p className="mt-2 text-sm font-semibold text-alert">{t('crackerLab.quizWrong')}</p>}
            {quizDone && <p className="mt-2 text-sm font-semibold text-success-dark dark:text-success">{t('crackerLab.quizRight')}</p>}

            {allDone && (
              <div className="mt-5">
                <button type="button" onClick={complete} className={primaryButton}>
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> {t('crackerLab.finish')}
                </button>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  )
}
