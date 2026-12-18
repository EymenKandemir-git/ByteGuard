// /labs/extra/:labId  the extra labs outside the learning path (packets, cloud, code).
// They are open to everyone, give lab XP the first time and count towards the
// "hands-on" part of the Security Score.
import { lazy } from 'react'
import { Navigate, useParams } from 'react-router'
import LabNotesDrawer from '../components/lab/LabNotesDrawer.jsx'
import { ChallengeChip, useChallenge, withMode } from '../components/lab/labMode.jsx'
import { EXTRA_LABS } from '../data/extras.js'

const LABS = {
  cracker: lazy(() => import('../components/lab/CrackerLab.jsx')),
  cloud: lazy(() => import('../components/lab/CloudLab.jsx')),
  code: lazy(() => import('../components/lab/CodeLab.jsx')),
}

export default function ExtraLabPage() {
  const { labId } = useParams()
  const challenge = useChallenge()
  const Lab = LABS[labId]
  if (!Lab || !EXTRA_LABS.some((lab) => lab.id === labId)) return <Navigate to="/labs" replace />
  return (
    <>
      {challenge && <ChallengeChip />}
      <Lab key={`${labId}-${challenge}`} finish={withMode({ key: null, type: 'lab', extra: `lab/${labId}` }, challenge)} exitTo="/labs" />
      <LabNotesDrawer labId={`extra/${labId}`} />
    </>
  )
}
