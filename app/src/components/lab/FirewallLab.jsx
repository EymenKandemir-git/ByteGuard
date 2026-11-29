// The firewall rules lab: the learner writes firewall rules for a school's
// server, then runs test traffic to see whether each connection is allowed or
// blocked. A mission is passed when every test gets the result it should.
import { ArrowDown, ArrowUp, Check, Globe, Laptop, Lightbulb, Plus, Server, ShieldAlert, Trash2, X } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { MISSIONS, NEW_RULE, PORTS, SERVICES, SOURCES, evaluate } from '../../data/firewallLab.js'
import { useI18n } from '../../i18n/I18nProvider.jsx'
import { useProgress } from '../../progress.jsx'
import { primaryButton, secondaryButton } from '../ui.jsx'
import { FinishScreen, TopBar } from '../lesson/LessonPlayer.jsx'

const ORIGIN_ICONS = { internet: Globe, laptop: Laptop, webserver: Server, attacker: ShieldAlert }

// Every rule gets a unique id so React can keep track of it when rules move.
let nextId = 1
const withIds = (rules) => rules.map((rule) => ({ ...rule, id: nextId++ }))

const selectClass =
  'w-full rounded-lg border-2 border-slate-300 bg-white px-2 py-1.5 text-sm font-semibold dark:border-slate-600 dark:bg-midnight'
const iconButton =
  'rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 disabled:opacity-30 disabled:hover:bg-transparent dark:hover:bg-slate-700'

function RuleRow({ rule, index, count, onChange, onMove, onRemove }) {
  const { t } = useI18n()
  const label = (part) => `${t('firewall.ruleNumber', { n: index + 1 })}: ${t(`firewall.columns.${part}`)}`

  return (
    <li className="flex flex-col gap-2 rounded-xl border border-slate-200 p-3 sm:flex-row sm:items-center dark:border-slate-700">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-black dark:bg-slate-700">
        {index + 1}
      </span>
      <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-[7rem_1fr_1fr]">
        <select
          value={rule.action}
          onChange={(event) => onChange({ action: event.target.value })}
          aria-label={label('action')}
          className={`${selectClass} ${rule.action === 'allow' ? 'text-success-dark dark:text-success' : 'text-alert'}`}
        >
          <option value="allow">{t('firewall.action.allow')}</option>
          <option value="block">{t('firewall.action.block')}</option>
        </select>
        <select value={rule.service} onChange={(event) => onChange({ service: event.target.value })} aria-label={label('service')} className={selectClass}>
          {SERVICES.map((service) => (
            <option key={service} value={service}>
              {t(`firewall.service.${service}`)}
            </option>
          ))}
        </select>
        <select value={rule.source} onChange={(event) => onChange({ source: event.target.value })} aria-label={label('source')} className={selectClass}>
          {SOURCES.map((source) => (
            <option key={source} value={source}>
              {t(`firewall.source.${source}`)}
            </option>
          ))}
        </select>
      </div>
      <div className="flex shrink-0 justify-end gap-1">
        <button type="button" className={iconButton} disabled={index === 0} onClick={() => onMove(-1)} aria-label={`${t('firewall.moveUp')} (${index + 1})`}>
          <ArrowUp className="h-4 w-4" />
        </button>
        <button type="button" className={iconButton} disabled={index === count - 1} onClick={() => onMove(1)} aria-label={`${t('firewall.moveDown')} (${index + 1})`}>
          <ArrowDown className="h-4 w-4" />
        </button>
        <button type="button" className={`${iconButton} hover:text-alert`} onClick={onRemove} aria-label={`${t('firewall.remove')} (${index + 1})`}>
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </li>
  )
}

function TrafficRow({ packet, result }) {
  const { t } = useI18n()
  const Icon = ORIGIN_ICONS[packet.from]
  const correct = result && result.action === packet.expect

  return (
    <li
      className={`flex flex-col gap-1 rounded-xl border-2 p-3 sm:flex-row sm:items-center sm:justify-between ${
        !result ? 'border-slate-200 dark:border-slate-700' : correct ? 'border-success/50 bg-success/5' : 'border-alert/50 bg-alert/5'
      }`}
    >
      <div className="flex items-start gap-3">
        <Icon className="mt-0.5 h-5 w-5 shrink-0 text-slate-500" aria-hidden="true" />
        <div>
          <p className="text-sm font-bold">
            {t(`firewall.origin.${packet.from}`)} → {t(`firewall.service.${packet.service}`)}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">{t(`firewall.should.${packet.expect}`)}</p>
        </div>
      </div>
      {result && (
        <div className="flex items-center gap-2 pl-8 text-sm sm:pl-0 sm:text-right">
          <div>
            <p className={`font-black ${result.action === 'allow' ? 'text-success-dark dark:text-success' : 'text-alert'}`}>
              {t(`firewall.result.${result.action}`)}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {result.ruleIndex === null ? t('firewall.matchedDefault') : t('firewall.matched', { n: result.ruleIndex + 1 })}
            </p>
          </div>
          {correct ? (
            <Check className="h-6 w-6 shrink-0 text-success" aria-label={t('lesson.correct')} />
          ) : (
            <X className="h-6 w-6 shrink-0 text-alert" aria-label={t('lesson.incorrect')} />
          )}
        </div>
      )}
    </li>
  )
}

// finish: { key, type } passed to progress.finishStep at the end.
export default function FirewallLab({ finish, exitTo }) {
  const { t } = useI18n()
  const navigate = useNavigate()
  const progress = useProgress()

  const [missionIndex, setMissionIndex] = useState(0)
  const [rules, setRules] = useState(() => withIds(MISSIONS[0].startRules))
  const [results, setResults] = useState(null) // results of the last test run
  const [failedMissions, setFailedMissions] = useState([]) // missions with a failed run
  const [showHint, setShowHint] = useState(false)
  const [summary, setSummary] = useState(null)

  const mission = MISSIONS[missionIndex]
  const passed = results !== null && results.every((result, i) => result.action === mission.traffic[i].expect)
  const wrongCount = results ? results.filter((result, i) => result.action !== mission.traffic[i].expect).length : 0

  // Any change to the rules clears the old test results.
  function updateRules(change) {
    setRules(change)
    setResults(null)
  }
  const changeRule = (index, fields) => updateRules((list) => list.map((rule, i) => (i === index ? { ...rule, ...fields } : rule)))
  const removeRule = (index) => updateRules((list) => list.filter((_, i) => i !== index))
  const addRule = () => updateRules((list) => [...list, ...withIds([NEW_RULE])])
  function moveRule(index, direction) {
    updateRules((list) => {
      const copy = [...list]
      ;[copy[index], copy[index + direction]] = [copy[index + direction], copy[index]]
      return copy
    })
  }

  function runTest() {
    const run = mission.traffic.map((packet) => evaluate(rules, packet))
    setResults(run)
    const ok = run.every((result, i) => result.action === mission.traffic[i].expect)
    if (!ok && !failedMissions.includes(mission.id)) setFailedMissions([...failedMissions, mission.id])
  }

  function nextMission() {
    if (missionIndex + 1 >= MISSIONS.length) {
      setSummary(progress.finishStep({ ...finish, perfect: failedMissions.length === 0 }))
      return
    }
    const next = missionIndex + 1
    setMissionIndex(next)
    setRules(withIds(MISSIONS[next].startRules))
    setResults(null)
    setShowHint(false)
  }

  function quit() {
    if (missionIndex === 0 || window.confirm(t('lesson.quitConfirm'))) navigate(exitTo)
  }

  if (summary) {
    const accuracy = Math.round(((MISSIONS.length - failedMissions.length) / MISSIONS.length) * 100)
    return <FinishScreen summary={summary} accuracy={accuracy} perfect={failedMissions.length === 0} practice={false} exitTo={exitTo} />
  }

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar percent={((missionIndex + (passed ? 1 : 0)) / MISSIONS.length) * 100} practice onQuit={quit} />

      <main id="main" className="mx-auto w-full max-w-3xl flex-1 space-y-5 px-4 pb-48 pt-6">
        {/* The mission */}
        <section className="rounded-3xl border-b-4 border-lab-dark bg-linear-to-br from-lab-dark to-lab p-5 text-white shadow-md">
          <p className="text-xs font-bold uppercase tracking-widest opacity-90">
            {t('firewall.title')} • {t('firewall.missionLabel', { n: missionIndex + 1, total: MISSIONS.length })}
          </p>
          <h1 className="mt-1 font-display text-2xl font-black">{t(`firewall.missions.${mission.id}.title`)}</h1>
          <p className="mt-2 leading-relaxed">{t(`firewall.missions.${mission.id}.goal`)}</p>
          {!finish.challenge && (<>
          <button
            type="button"
            onClick={() => setShowHint(!showHint)}
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 text-sm font-bold hover:bg-white/25"
            aria-expanded={showHint}
          >
            <Lightbulb className="h-4 w-4" aria-hidden="true" /> {t('firewall.hintButton')}
          </button>
          {showHint && <p className="mt-2 rounded-xl bg-black/20 px-3 py-2 text-sm">{t(`firewall.missions.${mission.id}.hint`)}</p>}
          </>)}
        </section>

        <p className="text-sm text-slate-600 dark:text-slate-400">{t('firewall.howItWorks')}</p>

        {/* The rules */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-card-dark">
          <h2 className="font-display text-lg font-black">{t('firewall.rulesTitle')}</h2>
          <ol className="mt-3 space-y-2">
            {rules.map((rule, index) => (
              <RuleRow
                key={rule.id}
                rule={rule}
                index={index}
                count={rules.length}
                onChange={(fields) => changeRule(index, fields)}
                onMove={(direction) => moveRule(index, direction)}
                onRemove={() => removeRule(index)}
              />
            ))}
            <li className="flex items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 text-sm font-bold text-alert dark:border-slate-600 dark:bg-midnight">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs dark:bg-slate-700">∞</span>
              {t('firewall.defaultRule')}
            </li>
          </ol>
          <button type="button" onClick={addRule} className={`${secondaryButton} mt-3`}>
            <Plus className="h-4 w-4" aria-hidden="true" /> {t('firewall.addRule')}
          </button>
        </section>

        {/* The test traffic */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-card-dark">
          <h2 className="font-display text-lg font-black">{t('firewall.trafficTitle')}</h2>
          <ul className="mt-3 space-y-2">
            {mission.traffic.map((packet, i) => (
              <TrafficRow key={`${packet.from}-${packet.service}`} packet={packet} result={results?.[i]} />
            ))}
          </ul>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            {t('firewall.portsNote', { https: PORTS.https, http: PORTS.http, ssh: PORTS.ssh, db: PORTS.db })}
          </p>
        </section>
      </main>

      {/* Bottom bar: run the test, then the result */}
      <footer
        className={`fixed inset-x-0 bottom-0 border-t-2 ${
          !results
            ? 'border-slate-200 bg-cloud dark:border-slate-800 dark:bg-midnight'
            : passed
              ? 'border-success/40 bg-green-50 dark:bg-green-950'
              : 'border-alert/40 bg-red-50 dark:bg-red-950'
        }`}
        aria-live="polite"
      >
        <div className="mx-auto flex max-w-3xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          {results && (
            <p className={`font-display text-lg font-black ${passed ? 'text-success-dark dark:text-success' : 'text-alert'}`}>
              {passed ? t('firewall.pass') : t('firewall.fail', { n: wrongCount })}
            </p>
          )}
          <div className="sm:ml-auto sm:w-56 sm:shrink-0">
            {passed ? (
              <button type="button" className={`${primaryButton} w-full`} onClick={nextMission} autoFocus>
                {missionIndex + 1 >= MISSIONS.length ? t('firewall.finish') : t('firewall.next')}
              </button>
            ) : (
              <button type="button" className={`${primaryButton} w-full`} onClick={runTest}>
                {t('firewall.run')}
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  )
}
