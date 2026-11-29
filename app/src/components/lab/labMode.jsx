// Guided or challenge mode for labs (blueprint #29). The mode is in the
// address: /lesson/<unit>/lab?mode=challenge. Challenge mode hides hints and
// tips, and gives extra XP the first time.
import { Swords } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { STEP_XP } from '../../data/units.js'
import { useI18n } from '../../i18n/I18nProvider.jsx'

export const CHALLENGE_BONUS_XP = 100

export function useChallenge() {
  const [params] = useSearchParams()
  return params.get('mode') === 'challenge'
}

// Adds the challenge flag and the bonus XP to a lab's finish object.
export const withMode = (finish, challenge) => (challenge ? { ...finish, challenge: true, xp: STEP_XP.lab + CHALLENGE_BONUS_XP } : finish)

export function ChallengeChip() {
  const { t } = useI18n()
  return (
    <p className="pointer-events-none fixed right-3 top-4 z-30 flex items-center gap-1.5 rounded-full bg-xp px-3 py-1 text-xs font-black uppercase tracking-wider text-white shadow" role="note">
      <Swords className="h-3.5 w-3.5" aria-hidden="true" /> {t('labs.challengeChip')}
    </p>
  )
}
