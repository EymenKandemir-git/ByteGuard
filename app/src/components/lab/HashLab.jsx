// The hash and certificate lab (curriculum Unit 7):
// 1. See the "avalanche effect": change one letter, the hash changes completely.
// 2. Verify a download: compare SHA-256 hashes to find the untouched file.
// 3. Check certificates: pick the ones a browser should warn about.
// Hashes are real SHA-256, calculated by the browser (Web Crypto).
import { CheckCircle2, Download, FileWarning, Lock, ShieldCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import { useProgress } from '../../progress.jsx'
import { useSettings } from '../../settings.jsx'
import { play } from '../../sound.js'
import { primaryButton } from '../ui.jsx'
import { FinishScreen, TopBar } from '../lesson/LessonPlayer.jsx'

async function sha256(text) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

// The pretend installer. Two mirrors serve a changed copy.
const REAL_FILE = 'ByteGuard Setup v2.1\n[program files]\n[license]'
const DOWNLOADS = [
  { id: 'a', text: 'ByteGuard Setup v2.1\n[program files]\n[license]\n[extra: remote-access tool]' },
  { id: 'b', text: REAL_FILE },
  { id: 'c', text: 'ByteGuard Setup v2.1\n[program files]\n[license] ' }, // one invisible extra space
]
// Certificates seen when visiting https://shop.example.test
const CERTS = [
  { id: 'ok', name: 'shop.example.test', issuer: 'Example Trust CA', valid: '2026-03-01 → 2027-03-01', bad: false },
  { id: 'expired', name: 'shop.example.test', issuer: 'Example Trust CA', valid: '2024-01-10 → 2025-01-10', bad: true },
  { id: 'mismatch', name: 'shop-example.test', issuer: 'Example Trust CA', valid: '2026-05-02 → 2027-05-02', bad: true },
  { id: 'unknown', name: 'shop.example.test', issuer: 'Totally Real Certs Ltd (not trusted)', valid: '2026-06-01 → 2027-06-01', bad: true },
]
const MISSIONS = ['avalanche', 'download', 'certs']

// A hash shown in groups, so it's easier to compare by eye.
function HashText({ value, compareTo }) {
  if (!value) return <span className="text-slate-400">…</span>
  return (
    <code className="break-all font-mono text-xs leading-relaxed">
      {value.match(/.{1,8}/g).map((chunk, i) => {
        const same = compareTo ? compareTo.slice(i * 8, i * 8 + 8) === chunk : true
        return (
          <span key={i} className={`mr-1 ${compareTo && !same ? 'rounded bg-alert/25' : ''}`}>
            {chunk}
          </span>
        )
      })}
    </code>
  )
}

export default function HashLab({ finish, exitTo }) {
  const { t } = useI18n()
  const navigate = useNavigate()
  const progress = useProgress()
  const { sound } = useSettings()

  const [mission, setMission] = useState(0)
  const [mistakes, setMistakes] = useState(0)
  const [summary, setSummary] = useState(null)
  const [passed, setPassed] = useState(false)
  const [feedback, setFeedback] = useState(null)

  // Mission 1
  const original = 'ByteGuard'
  const [text, setText] = useState(original)
  const [originalHash, setOriginalHash] = useState('')
  const [textHash, setTextHash] = useState('')
  // Mission 2
  const [officialHash, setOfficialHash] = useState('')
  const [computed, setComputed] = useState({})
  // Mission 3
  const [pickedCerts, setPickedCerts] = useState([])

  useEffect(() => {
    sha256(original).then(setOriginalHash)
    sha256(REAL_FILE).then(setOfficialHash)
  }, [])
  useEffect(() => {
    let current = true
    sha256(text).then((hash) => current && setTextHash(hash))
    return () => {
      current = false
    }
  }, [text])
  useEffect(() => {
    if (mission === 0 && textHash && originalHash && textHash !== originalHash && !passed) {
      setPassed(true)
      play('correct', sound)
    }
  }, [mission, textHash, originalHash, passed, sound])

  async function compute(id) {
    const file = DOWNLOADS.find((item) => item.id === id)
    const hash = await sha256(file.text)
    setComputed((old) => ({ ...old, [id]: hash }))
  }

  function chooseDownload(id) {
    const ok = DOWNLOADS.find((item) => item.id === id).text === REAL_FILE
    play(ok ? 'correct' : 'wrong', sound)
    if (ok) setPassed(true)
    else setMistakes((n) => n + 1)
    setFeedback({ ok, text: t(ok ? 'hashLab.downloadRight' : 'hashLab.downloadWrong') })
  }

  function checkCerts() {
    const bad = CERTS.filter((cert) => cert.bad).map((cert) => cert.id)
    const ok = bad.length === pickedCerts.length && bad.every((id) => pickedCerts.includes(id))
    play(ok ? 'correct' : 'wrong', sound)
    if (ok) setPassed(true)
    else setMistakes((n) => n + 1)
    setFeedback({ ok, text: t(ok ? 'hashLab.certsRight' : 'hashLab.certsWrong') })
  }

  function next() {
    if (mission + 1 >= MISSIONS.length) {
      setSummary(progress.finishStep({ ...finish, perfect: mistakes === 0 }))
      return
    }
    setMission(mission + 1)
    setPassed(false)
    setFeedback(null)
  }

  function quit() {
    if (mission === 0 || window.confirm(t('lesson.quitConfirm'))) navigate(exitTo)
  }

  if (summary) {
    return <FinishScreen summary={summary} accuracy={Math.max(0, 100 - mistakes * 25)} perfect={mistakes === 0} practice={false} exitTo={exitTo} />
  }

  const id = MISSIONS[mission]
  const card = 'rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-card-dark'

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar percent={((mission + (passed ? 1 : 0)) / MISSIONS.length) * 100} practice onQuit={quit} />

      <main id="main" className="mx-auto w-full max-w-3xl flex-1 space-y-5 px-4 pb-48 pt-6">
        <section className="rounded-3xl border-b-4 border-lab-dark bg-linear-to-br from-lab-dark to-lab p-5 text-white shadow-md">
          <p className="text-xs font-bold uppercase tracking-widest opacity-90">
            {t('hashLab.title')} • {t('firewall.missionLabel', { n: mission + 1, total: MISSIONS.length })}
          </p>
          <h1 className="mt-1 font-display text-2xl font-black">{t(`hashLab.${id}.title`)}</h1>
          <p className="mt-2 leading-relaxed">{t(`hashLab.${id}.goal`)}</p>
        </section>

        {id === 'avalanche' && (
          <section className={card}>
            <label className="block text-sm font-bold" htmlFor="hash-text">
              {t('hashLab.avalanche.label')}
            </label>
            <input id="hash-text" value={text} onChange={(e) => setText(e.target.value)} className="mt-1 w-full rounded-xl border-2 border-slate-300 bg-transparent px-3 py-2 font-mono dark:border-slate-600" />
            <p className="mt-4 text-xs font-bold uppercase tracking-wider text-slate-500">SHA-256 ({original})</p>
            <HashText value={originalHash} />
            <p className="mt-3 text-xs font-bold uppercase tracking-wider text-slate-500">SHA-256 ({t('hashLab.avalanche.yours')})</p>
            <HashText value={textHash} compareTo={originalHash} />
          </section>
        )}

        {id === 'download' && (
          <>
            <section className={card}>
              <p className="flex items-center gap-2 text-sm font-bold">
                <ShieldCheck className="h-4 w-4 text-success" aria-hidden="true" /> {t('hashLab.download.official')}
              </p>
              <HashText value={officialHash} />
            </section>
            {DOWNLOADS.map((file, i) => (
              <section key={file.id} className={card}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="flex items-center gap-2 font-bold">
                    <Download className="h-4 w-4" aria-hidden="true" /> {t('hashLab.download.mirror', { n: i + 1 })}: ByteGuard-Setup.exe
                  </p>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => compute(file.id)} className="rounded-lg bg-slate-200 px-3 py-1.5 text-sm font-bold dark:bg-slate-700">
                      {t('hashLab.download.calculate')}
                    </button>
                    <button type="button" onClick={() => chooseDownload(file.id)} disabled={passed} className="rounded-lg bg-brand px-3 py-1.5 text-sm font-bold text-white disabled:opacity-50">
                      {t('hashLab.download.install')}
                    </button>
                  </div>
                </div>
                {computed[file.id] && (
                  <div className="mt-2">
                    <HashText value={computed[file.id]} compareTo={officialHash} />
                  </div>
                )}
              </section>
            ))}
          </>
        )}

        {id === 'certs' && (
          <>
            <ul className="grid gap-3 sm:grid-cols-2">
              {CERTS.map((cert) => {
                const picked = pickedCerts.includes(cert.id)
                return (
                  <li key={cert.id}>
                    <button
                      type="button"
                      aria-pressed={picked}
                      disabled={passed}
                      onClick={() => setPickedCerts(picked ? pickedCerts.filter((x) => x !== cert.id) : [...pickedCerts, cert.id])}
                      className={`w-full rounded-2xl border-2 p-4 text-left text-sm transition ${picked ? 'border-alert bg-alert/10' : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-card-dark'}`}
                    >
                      <p className="flex items-center gap-2 font-bold">
                        {picked ? <FileWarning className="h-4 w-4 text-alert" aria-hidden="true" /> : <Lock className="h-4 w-4" aria-hidden="true" />}
                        {t('hashLab.certs.card')}
                      </p>
                      <dl className="mt-2 space-y-1 font-mono text-xs">
                        <div><dt className="inline text-slate-500">{t('hashLab.certs.issuedTo')}: </dt><dd className="inline">{cert.name}</dd></div>
                        <div><dt className="inline text-slate-500">{t('hashLab.certs.issuer')}: </dt><dd className="inline">{cert.issuer}</dd></div>
                        <div><dt className="inline text-slate-500">{t('hashLab.certs.valid')}: </dt><dd className="inline">{cert.valid}</dd></div>
                      </dl>
                    </button>
                  </li>
                )
              })}
            </ul>
            {!passed && (
              <button type="button" className={primaryButton} disabled={pickedCerts.length === 0} onClick={checkCerts}>
                {t('lesson.check')}
              </button>
            )}
          </>
        )}

        {feedback && (
          <p className={`rounded-xl px-4 py-3 text-sm font-semibold ${feedback.ok ? 'bg-success/15 text-success-dark dark:text-success' : 'bg-alert/10 text-alert'}`} role="status">
            {feedback.text}
          </p>
        )}
      </main>

      {passed && (
        <footer className="fixed inset-x-0 bottom-0 animate-slide-up border-t-2 border-success/40 bg-green-50 dark:bg-green-950" aria-live="polite">
          <div className="mx-auto flex max-w-3xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2 text-success-dark dark:text-success">
              <CheckCircle2 className="mt-1 h-5 w-5 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-display text-lg font-black">{t('sqlLab.missionDone')}</p>
                <p className="text-sm text-slate-700 dark:text-slate-300">{t(`hashLab.${id}.lesson`)}</p>
              </div>
            </div>
            <button type="button" className={`${primaryButton} sm:w-56`} onClick={next} autoFocus>
              {mission + 1 >= MISSIONS.length ? t('firewall.finish') : t('firewall.next')}
            </button>
          </div>
        </footer>
      )}
    </div>
  )
}
