// /lesson/:unitId/:lessonId  plays a lesson, lab, checkpoint or the threat check.
// /testout/:unitId           a hard test that skips a unit (and the ones before it) if passed.
// /practice/session/:mode    plays a practice session ("due", "mistakes" or "review").
import { useState } from 'react'
import { Navigate, useParams } from 'react-router'
import FirewallLab from '../components/lab/FirewallLab.jsx'
import SqlLab from '../components/lab/SqlLab.jsx'
import LessonPlayer from '../components/lesson/LessonPlayer.jsx'
import { buildCheckpoint, buildFromIds, buildLesson, questionIds, shuffle } from '../content/index.js'
import { findStep, findUnit, stepKey, withStatus } from '../data/units.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { useProgress } from '../progress.jsx'

const PRACTICE_SIZE = 8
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
  const { completed, unlockAll } = useProgress()
  const found = findStep(unitId, lessonId)

  if (!found) return <Navigate to="/learn" replace />
  // Locked steps can't be opened by typing their address.
  if (found.unit) {
    const status = withStatus(found.unit, completed, unlockAll).find((step) => step.id === lessonId).status
    if (status === 'locked') return <Navigate to="/learn" replace />
  }
  const key = `${unitId}/${lessonId}`
  const finish = { key: stepKey(unitId, lessonId), type: 'lab' }
  if (found.step.kind === 'firewall') return <FirewallLab key={key} finish={finish} exitTo="/learn" />
  if (found.step.kind === 'sql') return <SqlLab key={key} finish={finish} exitTo="/learn" />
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

function PracticeSession({ mode }) {
  const { language } = useI18n()
  const { mistakes, completed, dueCards } = useProgress()
  const [lesson] = useState(() => {
    const ids = mode === 'mistakes' ? mistakes : mode === 'due' ? shuffle(dueCards) : shuffle(questionIds(completed))
    return buildFromIds(language, ids.slice(0, PRACTICE_SIZE))
  })
  return (
    <LessonPlayer
      items={lesson.items}
      translated={lesson.translated}
      finish={{ key: null, type: 'practice', practice: true }}
      exitTo="/practice"
    />
  )
}

export function PracticeSessionPage() {
  const { mode } = useParams()
  if (!['mistakes', 'review', 'due'].includes(mode)) return <Navigate to="/practice" replace />
  return <PracticeSession key={mode} mode={mode} />
}
