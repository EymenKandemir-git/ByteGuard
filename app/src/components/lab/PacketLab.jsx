// The Packet Detective lab: filter a captured list of network packets to find
// ARP spoofing and a DNS tunnel, then choose the first response.
import { CheckCircle2, Search, ShieldCheck } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { PROTOCOLS, QUESTIONS, buildCapture } from '../../data/packetLab.js'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import { useProgress } from '../../progress.jsx'
import { useSettings } from '../../settings.jsx'
import { play } from '../../sound.js'
import { primaryButton } from '../ui.jsx'
import { FinishScreen, TopBar } from '../lesson/LessonPlayer.jsx'

const PROTOCOL_COLORS = {
  ARP: 'bg-amber-400/20 text-amber-200',
  DNS: 'bg-sky-400/20 text-sky-200',
  TCP: 'bg-slate-400/15 text-slate-200',
}

function shuffledOrder(length) {
  const arr = Array.from({ length }, (_, i) => i)
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export default function PacketLab({ finish, exitTo }) {
  const { t } = useI18n()
  const navigate = useNavigate()
  const progress = useProgress()
  const { sound } = useSettings()
  const capture = useMemo(() => buildCapture(), [])

  const [protocol, setProtocol] = useState('all')
  const [query, setQuery] = useState('')
  const [solved, setSolved] = useState([])
  const [order] = useState(() => Object.fromEntries(QUESTIONS.map((q) => [q.id, shuffledOrder(q.options.length)])))
  const [picked, setPicked] = useState({})
  const [wrong, setWrong] = useState({})
  const [mistakes, setMistakes] = useState(0)
  const [selected, setSelected] = useState(null) // packet number shown in the details panel
  const [summary, setSummary] = useState(null)

  const q = query.trim().toLowerCase()
  const shown = capture.filter(
    (p) => (protocol === 'all' || p.protocol === protocol) && (!q || `${p.src} ${p.dst} ${p.info}`.toLowerCase().includes(q)),
  )
  const openIndex = QUESTIONS.findIndex((question) => !solved.includes(question.id))
  const allSolved = openIndex === -1
  const details = capture.find((p) => p.no === selected)

  function answer(question, index) {
    setPicked({ ...picked, [question.id]: index })
    if (index === question.answer) {
      play('correct', sound)
      setSolved([...solved, question.id])
      setWrong({ ...wrong, [question.id]: false })
    } else {
      play('wrong', sound)
      setMistakes((n) => n + 1)
      setWrong({ ...wrong, [question.id]: true })
    }
  }

  function quit() {
    if (solved.length === 0 || window.confirm(t('lesson.quitConfirm'))) navigate(exitTo)
  }

  if (summary) {
    return <FinishScreen summary={summary} accuracy={Math.round((QUESTIONS.length / (QUESTIONS.length + mistakes)) * 100)} perfect={mistakes === 0} practice={false} exitTo={exitTo} />
  }

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar percent={(solved.length / QUESTIONS.length) * 100} practice onQuit={quit} />

      <main id="main" className="mx-auto grid w-full max-w-6xl flex-1 gap-5 px-4 pb-32 pt-6 lg:grid-cols-[20rem_1fr]">
        <div className="space-y-4">
          <section className="rounded-2xl border-b-4 border-lab-dark bg-linear-to-br from-lab-dark to-lab p-5 text-white shadow-md">
            <p className="text-xs font-bold font-mono opacity-90">{t('packetLab.title')}</p>
            <h1 className="mt-1 font-display text-xl font-extrabold">{t('packetLab.mission')}</h1>
            <p className="mt-2 text-sm leading-relaxed">{t('packetLab.goal')}</p>
          </section>

          {QUESTIONS.map((question, i) => {
            const isSolved = solved.includes(question.id)
            if (!isSolved && i !== openIndex) return null
            return (
              <section key={question.id} className="animate-pop rounded-2xl border border-slate-200 bg-white p-4 dark:border-line dark:bg-card-dark">
                <h2 className="flex items-start gap-2 font-display font-extrabold">
                  {isSolved && <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" aria-hidden="true" />}
                  {i + 1}. {t(`packetLab.questions.${question.id}.q`)}
                </h2>
                <div className="mt-3 grid gap-2" role="radiogroup">
                  {(order[question.id] ?? question.options.map((_, idx) => idx)).map((index) => {
                    const option = question.options[index]
                    const isPicked = picked[question.id] === index
                    return (
                      <button
                        key={option}
                        type="button"
                        role="radio"
                        aria-checked={isPicked}
                        disabled={isSolved}
                        onClick={() => answer(question, index)}
                        className={`rounded-xl border-[1.5px] px-3 py-2 text-left text-sm font-semibold ${question.id !== 'action' ? 'font-mono' : ''} ${
                          isPicked && isSolved
                            ? 'border-success bg-success/10'
                            : isPicked && wrong[question.id]
                              ? 'animate-shake border-alert bg-alert/10'
                              : 'border-slate-300 hover:bg-slate-50 dark:border-line-strong dark:hover:bg-slate-800'
                        }`}
                      >
                        {question.id === 'action' ? t(`packetLab.actions.${option}`) : option}
                      </button>
                    )
                  })}
                </div>
                {wrong[question.id] && !finish.challenge && <p className="mt-2 text-sm text-alert">{t(`packetLab.questions.${question.id}.tip`)}</p>}
                {isSolved && <p className="mt-2 text-sm text-success-dark dark:text-success">{t(`packetLab.questions.${question.id}.why`)}</p>}
              </section>
            )
          })}

          <p className="flex items-start gap-2 rounded-xl bg-xp/15 px-3 py-2 text-xs font-semibold text-xp-dark dark:text-xp">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {t('packetLab.rules')}
          </p>
        </div>

        {/* The packet viewer */}
        <section className="flex min-w-0 flex-col overflow-hidden rounded-2xl border-[1.5px] border-slate-700 bg-midnight text-slate-200 shadow-lg" aria-label={t('packetLab.viewer')}>
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-700 p-2">
            <div className="flex gap-1" role="group" aria-label={t('packetLab.protocol')}>
              {['all', ...PROTOCOLS].map((id) => (
                <button key={id} type="button" aria-pressed={protocol === id} onClick={() => setProtocol(id)} className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${protocol === id ? 'bg-brand text-on-brand' : 'bg-slate-800'}`}>
                  {id === 'all' ? t('packetLab.all') : id}
                </button>
              ))}
            </div>
            <label className="flex min-w-40 flex-1 items-center gap-2 rounded-lg bg-slate-800 px-2 py-1.5">
              <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="sr-only">{t('packetLab.search')}</span>
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('packetLab.search')} className="w-full bg-transparent font-mono text-sm outline-none" spellCheck={false} />
            </label>
            <span className="text-xs text-slate-400">{t('logLab.count', { shown: shown.length, total: capture.length })}</span>
          </div>
          <div className="h-[26rem] overflow-auto">
            <table className="w-full min-w-[40rem] text-left font-mono text-xs">
              <thead className="sticky top-0 bg-slate-800 text-slate-300">
                <tr>
                  {['no', 'time', 'source', 'destination', 'protocol', 'info'].map((col) => (
                    <th key={col} scope="col" className="px-2 py-1.5 font-bold">{t(`packetLab.columns.${col}`)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {shown.map((p) => (
                  <tr
                    key={p.no}
                    onClick={() => setSelected(p.no)}
                    className={`cursor-pointer border-t border-slate-800 hover:bg-slate-700/60 ${selected === p.no ? 'bg-brand/25' : PROTOCOL_COLORS[p.protocol]}`}
                  >
                    <td className="px-2 py-1">
                      <button type="button" onClick={() => setSelected(p.no)} className="underline-offset-2 hover:underline" aria-label={t('packetLab.showPacket', { n: p.no })}>
                        {p.no}
                      </button>
                    </td>
                    <td className="px-2 py-1">{p.time}</td>
                    <td className="px-2 py-1">{p.src}</td>
                    <td className="px-2 py-1">{p.dst}</td>
                    <td className="px-2 py-1 font-bold">{p.protocol}</td>
                    <td className="whitespace-nowrap px-2 py-1">{p.info}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {shown.length === 0 && <p className="p-3 text-slate-400">{t('logLab.noMatches')}</p>}
          </div>
          {/* Details of the clicked packet */}
          <div className="border-t border-slate-700 p-3 font-mono text-xs" aria-live="polite">
            {details ? (
              <p className="break-all">
                <span className="font-bold text-brand">#{details.no}</span> {details.protocol} {details.src} → {details.dst}: {details.info}
              </p>
            ) : (
              <p className="text-slate-400">{t('packetLab.clickPacket')}</p>
            )}
          </div>
        </section>
      </main>

      {allSolved && (
        <footer className="fixed inset-x-0 bottom-0 animate-slide-up border-t-[1.5px] border-success/40 bg-green-50 dark:bg-green-950" aria-live="polite">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-success-dark dark:text-success">
              <p className="font-display text-lg font-extrabold">{t('packetLab.doneTitle')}</p>
              <p className="text-sm text-slate-700 dark:text-slate-300">{t('packetLab.doneText')}</p>
            </div>
            <button type="button" className={`${primaryButton} sm:w-56`} onClick={() => setSummary(progress.finishStep({ ...finish, perfect: mistakes === 0 }))} autoFocus>
              {t('firewall.finish')}
            </button>
          </div>
        </footer>
      )}
    </div>
  )
}
