// /ctf  Mini-CTF: find hidden flags with a small decoding toolbox (blueprint #23).
// Flags are checked by comparing SHA-256 hashes, and after 5 wrong tries the
// form pauses for a few seconds (blueprint #97: rate-limited submissions).
import { CheckCircle2, ChevronDown, Code2, Flag, Lightbulb, Wrench } from 'lucide-react'
import { useEffect, useState } from 'react'
import { usePartOn } from '../admin/Part.jsx'
import { Card, PageHeader, ProgressBar, primaryButton, secondaryButton } from '../components/ui.jsx'
import { caesar, fromBase64, fromHex, sha256 } from '../data/ctf.js'
import { useCtf } from '../data/localized.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { useProgress } from '../progress.jsx'
import { useSettings } from '../settings.jsx'
import { play } from '../sound.js'

const MAX_TRIES = 5
const PAUSE_SECONDS = 15

// ---------- The toolbox ----------
function Toolbox() {
  const { t } = useI18n()
  const [input, setInput] = useState('')
  const [shift, setShift] = useState(1)
  const [output, setOutput] = useState('')

  async function runTool(tool) {
    let result = null
    if (tool === 'base64') result = fromBase64(input)
    if (tool === 'hex') result = fromHex(input)
    if (tool === 'caesar') result = caesar(input, -shift)
    if (tool === 'rot13') result = caesar(input, 13)
    if (tool === 'sha256') result = await sha256(input)
    setOutput(result ?? t('ctf.toolError'))
  }

  const tool = 'rounded-lg bg-slate-800 px-2.5 py-1.5 font-mono text-xs font-bold text-slate-100 hover:bg-slate-700'
  return (
    <Card className="border-[1.5px] border-slate-700 bg-midnight! p-4 text-slate-100">
      <h2 className="flex items-center gap-2 font-display font-extrabold text-white">
        <Wrench className="h-5 w-5 text-brand" aria-hidden="true" /> {t('ctf.toolbox')}
      </h2>
      <label htmlFor="ctf-tool-input" className="mt-3 block text-xs font-bold text-slate-400">
        {t('ctf.toolInput')}
      </label>
      <textarea id="ctf-tool-input" value={input} onChange={(e) => setInput(e.target.value)} rows={2} spellCheck={false} className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 p-2 font-mono text-sm outline-none focus:border-brand" />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button type="button" className={tool} onClick={() => runTool('base64')}>Base64 → text</button>
        <button type="button" className={tool} onClick={() => runTool('hex')}>Hex → text</button>
        <button type="button" className={tool} onClick={() => runTool('rot13')}>ROT13</button>
        <span className="flex items-center gap-1">
          <button type="button" className={tool} onClick={() => runTool('caesar')}>
            Caesar −{shift}
          </button>
          <label className="sr-only" htmlFor="ctf-shift">{t('ctf.shift')}</label>
          <input id="ctf-shift" type="number" min={1} max={25} value={shift} onChange={(e) => setShift(Math.min(25, Math.max(1, Number(e.target.value) || 1)))} className="w-14 rounded-lg border border-slate-600 bg-slate-900 px-1.5 py-1 font-mono text-xs" />
        </span>
        <button type="button" className={tool} onClick={() => runTool('sha256')}>SHA-256</button>
      </div>
      <p className="mt-3 text-xs font-bold text-slate-400">{t('ctf.toolOutput')}</p>
      <output className="mt-1 block min-h-10 break-all rounded-lg bg-slate-900 p-2 font-mono text-sm text-brand" aria-live="polite">
        {output}
      </output>
    </Card>
  )
}

// ---------- What each challenge shows ----------
function Artifact({ artifact }) {
  const { t } = useI18n()
  const [showSource, setShowSource] = useState(false)
  const box = 'mt-3 overflow-x-auto rounded-xl bg-slate-100 p-3 font-mono text-sm dark:bg-midnight'

  if (artifact.kind === 'text') {
    return (
      <div className={box}>
        <p className="text-xs font-bold text-slate-500">{artifact.label}</p>
        <p className="mt-1 select-all break-all">{artifact.text}</p>
      </div>
    )
  }
  if (artifact.kind === 'page') {
    return (
      <div className="mt-3 overflow-hidden rounded-xl border-[1.5px] border-line-strong">
        <div className="flex items-center justify-between gap-2 bg-slate-200 px-3 py-1.5 text-xs dark:bg-slate-800">
          <span className="truncate font-semibold">{artifact.title}</span>
          <button type="button" onClick={() => setShowSource(!showSource)} aria-pressed={showSource} className="flex items-center gap-1 rounded-md bg-white px-2 py-0.5 font-bold dark:bg-slate-700">
            <Code2 className="h-3.5 w-3.5" aria-hidden="true" /> {t('ctf.viewSource')}
          </button>
        </div>
        {showSource ? (
          <pre className="overflow-x-auto bg-midnight p-3 text-xs leading-relaxed text-slate-100">{artifact.source.join('\n')}</pre>
        ) : (
          <p className="bg-white p-6 text-center font-display text-lg font-extrabold dark:bg-card-dark">{artifact.visible}</p>
        )}
      </div>
    )
  }
  if (artifact.kind === 'table') {
    return (
      <div className={box}>
        <p className="text-xs font-bold text-slate-500">{artifact.label}</p>
        <table className="mt-1 w-full text-left text-xs sm:text-sm">
          <tbody>
            {artifact.rows.map(([name, value]) => (
              <tr key={name} className="border-t border-line">
                <th scope="row" className="py-1 pr-3 font-bold">{name}</th>
                <td className="select-all break-all py-1">{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }
  if (artifact.kind === 'posts') {
    return (
      <div className="mt-3 space-y-2 rounded-xl bg-slate-100 p-3 dark:bg-midnight">
        <p className="text-xs font-bold text-slate-500">{artifact.label}</p>
        {artifact.posts.map((post) => (
          <p key={post} className="rounded-lg bg-white p-2 text-sm dark:bg-card-dark">{post}</p>
        ))}
      </div>
    )
  }
  // kind: hash
  return (
    <div className={box}>
      <p className="text-xs font-bold text-slate-500">{artifact.label}</p>
      <p className="mt-1 select-all break-all">{artifact.hash}</p>
      <p className="mt-3 text-xs font-bold text-slate-500">{t('ctf.wordlist')}</p>
      <p className="mt-1 flex flex-wrap gap-2">
        {artifact.words.map((word) => (
          <span key={word} className="select-all rounded bg-white px-1.5 dark:bg-card-dark">{word}</span>
        ))}
      </p>
    </div>
  )
}

// ---------- One challenge ----------
function Challenge({ challenge, solved, open, onToggle }) {
  const { t } = useI18n()
  const progress = useProgress()
  const { sound } = useSettings()
  const [flag, setFlag] = useState('')
  const [message, setMessage] = useState(null) // { ok, text }
  const [showHint, setShowHint] = useState(false)
  const [tries, setTries] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(0) // pause after too many wrong tries

  const paused = secondsLeft > 0
  // While paused, count down once a second.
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
      return
    }
    play('wrong', sound)
    const next = tries + 1
    setTries(next)
    if (next % MAX_TRIES === 0) setSecondsLeft(PAUSE_SECONDS)
    setMessage({ ok: false, text: /^bg\{.+\}$/i.test(flag.trim()) ? t('ctf.wrong') : t('ctf.format') })
  }


  return (
    <Card className={`p-0 ${solved ? 'border-success/50' : ''}`}>
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-center gap-3 p-4 text-left">
        {solved ? <CheckCircle2 className="h-6 w-6 shrink-0 text-success" aria-hidden="true" /> : <Flag className="h-6 w-6 shrink-0 text-lab" aria-hidden="true" />}
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-bold text-muted">{t(`ctf.categories.${challenge.category}`)}</span>
          <span className="block font-display text-lg font-extrabold">{challenge.title}</span>
        </span>
        <span className="shrink-0 rounded-full bg-xp/15 px-2.5 py-1 text-xs font-extrabold text-xp-dark dark:text-xp">{challenge.points} XP</span>
        <ChevronDown className={`h-5 w-5 shrink-0 transition ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        <span className="sr-only">{solved ? t('learn.status.done') : ''}</span>
      </button>

      {open && (
        <div className="border-t border-slate-200 p-4 dark:border-line">
          <p>{challenge.story}</p>
          <Artifact artifact={challenge.artifact} />

          {solved ? (
            <p className="mt-4 rounded-xl bg-success/10 p-3 text-sm font-semibold text-success-dark dark:text-success">
              <CheckCircle2 className="mr-1 inline h-4 w-4" aria-hidden="true" /> {t('ctf.solved')} {challenge.lesson}
            </p>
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

          {!solved && (
            <div className="mt-3">
              <button type="button" onClick={() => setShowHint(!showHint)} aria-expanded={showHint} className="inline-flex items-center gap-1.5 rounded-lg bg-xp/15 px-3 py-1.5 text-sm font-bold text-xp-dark dark:text-xp">
                <Lightbulb className="h-4 w-4" aria-hidden="true" /> {t('lesson.hint')}
              </button>
              {showHint && <p className="mt-2 text-sm">{challenge.hint}</p>}
            </div>
          )}
        </div>
      )}
    </Card>
  )
}

export default function CtfPage() {
  const { t } = useI18n()
  const progress = useProgress()
  const partOn = usePartOn()
  const CTF = useCtf()
  const solvedIds = (progress.extras ?? []).filter((id) => id.startsWith('ctf/')).map((id) => id.slice(4))
  const [openId, setOpenId] = useState(() => CTF.find((c) => !solvedIds.includes(c.id))?.id ?? null)
  const total = CTF.reduce((sum, c) => sum + c.points, 0)
  const earned = CTF.filter((c) => solvedIds.includes(c.id)).reduce((sum, c) => sum + c.points, 0)

  return (
    <div className="page-grid items-start">
      <PageHeader icon={Flag} title={t('nav.ctf')} intro={t('ctf.intro')} />

      <Card className="p-5 xl:col-start-1">
        <div className="mb-2 flex justify-between text-sm font-bold">
          <span>{t('ctf.flagsFound', { n: solvedIds.length, total: CTF.length })}</span>
          <span className="tabular-nums">{earned}/{total} XP</span>
        </div>
        <ProgressBar percent={(solvedIds.length / CTF.length) * 100} colorClass="bg-lab" label={t('ctf.flagsFound', { n: solvedIds.length, total: CTF.length })} />
        <p className="mt-3 text-xs text-muted">{t('ctf.rules')}</p>
      </Card>

      {/* On wide screens the toolbox stays in view next to the challenges */}
      {partOn('ctf.toolbox') && (
        <div className="xl:sticky xl:top-4 xl:col-start-2 xl:row-span-4 xl:row-start-2">
          <Toolbox />
        </div>
      )}

      <div className="space-y-3 xl:col-start-1">
        {CTF.filter((challenge) => partOn(`ctf.c_${challenge.id}`)).map((challenge) => (
          <Challenge
            key={challenge.id}
            challenge={challenge}
            solved={solvedIds.includes(challenge.id)}
            open={openId === challenge.id}
            onToggle={() => setOpenId(openId === challenge.id ? null : challenge.id)}
          />
        ))}
      </div>

      {solvedIds.length === CTF.length && (
        <p className="rounded-xl bg-success/10 p-4 text-center xl:col-start-1 font-display font-extrabold text-success-dark dark:text-success">{t('ctf.allDone')}</p>
      )}
      <p className="pb-4 text-center xl:col-start-1">
        <button type="button" className={secondaryButton} onClick={() => setOpenId(null)}>
          {t('ctf.collapse')}
        </button>
      </p>
    </div>
  )
}
