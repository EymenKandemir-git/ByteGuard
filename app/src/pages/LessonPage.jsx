// /lesson/:unitId/:lessonId  plays a lesson, lab, checkpoint or the threat check.
// /testout/:unitId           a hard test that skips a unit (and the ones before it) if passed.
// /practice/session/:mode    plays a practice session ("due", "mistakes" or "review").
import { lazy, useState } from 'react'
import { Navigate, useParams } from 'react-router'
import LabNotesDrawer from '../components/lab/LabNotesDrawer.jsx'
import { ChallengeChip, useChallenge, withMode } from '../components/lab/labMode.jsx'
import LessonPlayer from '../components/lesson/LessonPlayer.jsx'
import { buildCheckpoint, buildFromIds, buildLesson, prepare, questionIds, shuffle } from '../content/index.js'
import { generateDrill } from '../data/generators.js'
import { findStep, findUnit, stepKey, withStatus } from '../data/units.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { rule } from '../admin/store.js'
import { weakestUnit } from '../insights.js'
import { useProgress } from '../progress.jsx'

// Labs are loaded only when opened (they are big and not needed for normal lessons).
const FirewallLab = lazy(() => import('../components/lab/FirewallLab.jsx'))
const HashLab = lazy(() => import('../components/lab/HashLab.jsx'))
const LogLab = lazy(() => import('../components/lab/LogLab.jsx'))
const MalwareLab = lazy(() => import('../components/lab/MalwareLab.jsx'))
const PacketLab = lazy(() => import('../components/lab/PacketLab.jsx'))
const ReportLab = lazy(() => import('../components/lab/ReportLab.jsx'))
const RolesLab = lazy(() => import('../components/lab/RolesLab.jsx'))
const SqlLab = lazy(() => import('../components/lab/SqlLab.jsx'))
const TerminalLab = lazy(() => import('../components/lab/TerminalLab.jsx'))

const PRACTICE_SIZE = rule('practiceSize')
const TEST_OUT_SIZE = 12

// Builds the questions once, when the lesson opens, so they don't reshuffle
// while the learner is answering.
function LessonSession({ unitId, lessonId, type }) {
  const { language } = useI18n()
  const [lesson] = useState(() =>
    type === 'checkpoint' ? buildCheckpoint(language, unitId) : buildLesson(language, unitId, lessonId),
  )
  return (
    <LessonPlayer
      items={lesson.items}
      translated={lesson.translated}
      finish={{ key: stepKey(unitId, lessonId), type }}
      exitTo={type === 'threat' ? '/threat' : '/learn'}
    />
  )
}

export function LessonPage() {
  const { unitId, lessonId } = useParams()
  const challenge = useChallenge()
  const { completed, unlockAll } = useProgress()
  const found = findStep(unitId, lessonId)

  if (!found) return <Navigate to="/learn" replace />
  // Locked steps can't be opened by typing their address.
  if (found.unit) {
    const status = withStatus(found.unit, completed, unlockAll).find((step) => step.id === lessonId).status
    if (status === 'locked') return <Navigate to="/learn" replace />
  }
  const key = `${unitId}/${lessonId}/${challenge ? 'challenge' : 'guided'}`
  const finish = withMode({ key: stepKey(unitId, lessonId), type: 'lab' }, challenge)
  const LABS = { firewall: FirewallLab, sql: SqlLab, terminal: TerminalLab, hash: HashLab, logs: LogLab, packets: PacketLab, malware: MalwareLab, roles: RolesLab, report: ReportLab }
  const Lab = LABS[found.step.kind]
  if (Lab) {
    return (
      <>
        {challenge && <ChallengeChip />}
        <Lab key={key} finish={finish} exitTo={challenge ? "/labs" : "/learn"} />
        <LabNotesDrawer labId={stepKey(unitId, lessonId)} />
      </>
    )
  }
  return <LessonSession key={key} unitId={unitId} lessonId={lessonId} type={found.step.type} />
}

function TestOutSession({ unitId }) {
  const { language } = useI18n()
  const [lesson] = useState(() => buildCheckpoint(language, unitId, TEST_OUT_SIZE))
  return (
    <LessonPlayer
      items={lesson.items}
      translated={lesson.translated}
      finish={{ key: stepKey(unitId, 'checkpoint'), type: 'checkpoint', testOut: unitId }}
      exitTo="/learn"
    />
  )
}

export function TestOutPage() {
  const { unitId } = useParams()
  if (!findUnit(unitId)) return <Navigate to="/learn" replace />
  return <TestOutSession key={unitId} unitId={unitId} />
}

// The questions of a unit's finished steps (or all of its steps if none are finished).
function unitQuestionIds(unitId, completed) {
  const keys = findUnit(unitId)?.unit.steps.map((step) => stepKey(unitId, step.id)) ?? []
  const done = keys.filter((key) => completed.includes(key))
  return questionIds(done.length ? done : keys)
}

// "Today's session" (blueprint #9): due reviews first, then mistakes, then the
// weak spot, topped up with older questions, plus one hands-on micro-challenge
// (spot the bad line / inspect the message / a scenario) at the end.
function todayIds({ dueCards, mistakes, completed, skills }) {
  const picked = []
  const add = (ids, max) => {
    for (const id of shuffle(ids)) {
      if (picked.length >= PRACTICE_SIZE - 1 || max <= 0) break
      if (!picked.includes(id)) {
        picked.push(id)
        max--
      }
    }
  }
  add(dueCards, 4)
  add(mistakes, 2)
  const weak = weakestUnit(skills)
  if (weak) add(unitQuestionIds(weak.unit.id, completed), 2)
  add(questionIds(completed), PRACTICE_SIZE)
  const challenge = shuffle(questionIds(completed, ['spot', 'inspect', 'scenario'])).find((id) => !picked.includes(id))
  return challenge ? [...picked, challenge] : picked
}

function PracticeSession({ mode }) {
  const { language, t } = useI18n()
  const progress = useProgress()
  const { mistakes, completed, dueCards, skills } = progress
  const [lesson] = useState(() => {
    // Fresh questions made from templates (blueprint #56)
    if (mode === 'generated') return { items: generateDrill(t, PRACTICE_SIZE).map((item) => prepare(item, item.id)), translated: true }
    let ids
    if (mode === 'mistakes') ids = mistakes
    else if (mode === 'due') ids = shuffle(dueCards)
    else if (mode === 'today') ids = todayIds(progress)
    else if (mode === 'weak') ids = shuffle(unitQuestionIds(weakestUnit(skills)?.unit.id, completed))
    else if (mode.startsWith('fix-')) {
      // Remediation: this unit's mistakes first, then its other questions.
      const unitId = mode.slice(4)
      const own = mistakes.filter((id) => id.startsWith(`${unitId}/`))
      ids = [...shuffle(own), ...shuffle(unitQuestionIds(unitId, completed).filter((id) => !own.includes(id)))]
    }
    else ids = shuffle(questionIds(completed))
    return buildFromIds(language, ids.slice(0, PRACTICE_SIZE))
  })
  return (
    <LessonPlayer
      items={lesson.items}
      translated={lesson.translated}
      finish={{ key: null, type: 'practice', practice: true, session: mode === 'today' }}
      exitTo={mode === 'today' ? '/learn' : '/practice'}
    />
  )
}

export function PracticeSessionPage() {
  const { mode } = useParams()
  const known = ['mistakes', 'review', 'due', 'today', 'weak', 'generated'].includes(mode) || (mode.startsWith('fix-') && findUnit(mode.slice(4)))
  if (!known) return <Navigate to="/practice" replace />
  return <PracticeSession key={mode} mode={mode} />
}
