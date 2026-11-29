// /lesson/:unitId/:lessonId  plays a lesson, lab, checkpoint or the threat check.
// /practice/session/:mode    plays a practice session ("mistakes" or "review").
import { useState } from 'react'
import { Navigate, useParams } from 'react-router'
import FirewallLab from '../components/lab/FirewallLab.jsx'
import SqlLab from '../components/lab/SqlLab.jsx'
import LessonPlayer from '../components/lesson/LessonPlayer.jsx'
import { buildCheckpoint, buildFromIds, buildLesson, questionIds, shuffle } from '../content/index.js'
import { findStep, stepKey, withStatus } from '../data/units.js'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { useProgress } from '../progress.jsx'

const PRACTICE_SIZE = 8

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
  if (found.step.kind === 'firewall') {
    return <FirewallLab key={`${unitId}/${lessonId}`} finish={{ key: stepKey(unitId, lessonId), type: 'lab' }} exitTo="/learn" />
  }
  if (found.step.kind === 'sql') {
    return <SqlLab key={`${unitId}/${lessonId}`} finish={{ key: stepKey(unitId, lessonId), type: 'lab' }} exitTo="/learn" />
  }
  return <LessonSession key={`${unitId}/${lessonId}`} unitId={unitId} lessonId={lessonId} type={found.step.type} />
}

function PracticeSession({ mode }) {
  const { language } = useI18n()
  const { mistakes, completed } = useProgress()
  const [lesson] = useState(() => {
    const ids = mode === 'mistakes' ? mistakes : shuffle(questionIds(completed))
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
  if (mode !== 'mistakes' && mode !== 'review') return <Navigate to="/practice" replace />
  return <PracticeSession key={mode} mode={mode} />
}
