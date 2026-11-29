// "Byte", the shield robot mascot, drawn as an SVG (shapes described in code),
// so it stays sharp at any size and needs no image file.
//
// mood:  how Byte looks (happy, cheer, proud, thinking, worried, sad, wow)
// Byte also wears the colour and accessory the learner equipped in the shop.
import { useProgress } from '../progress.jsx'

export const MASCOT_COLORS = {
  teal: { body: '#14b8a6', edge: '#0f766e' },
  violet: { body: '#8b5cf6', edge: '#5b21b6' },
  amber: { body: '#f59e0b', edge: '#b45309' },
  rose: { body: '#f43f5e', edge: '#be123c' },
  sky: { body: '#0ea5e9', edge: '#0369a1' },
}

const EYE = '#22c55e'

// Eyes and mouth for each mood.
function Face({ mood }) {
  const stroke = { stroke: EYE, strokeWidth: 3, strokeLinecap: 'round', fill: 'none' }
  const roundEyes = (r = 4.5) => (
    <>
      <circle cx="39" cy="46" r={r} fill={EYE} />
      <circle cx="61" cy="46" r={r} fill={EYE} />
    </>
  )
  const happyEyes = (
    <>
      <path d="M35 47 Q39 42 43 47" {...stroke} />
      <path d="M57 47 Q61 42 65 47" {...stroke} />
    </>
  )
  switch (mood) {
    case 'cheer':
      return (
        <>
          {happyEyes}
          <path d="M42 54 Q50 64 58 54 Z" fill={EYE} />
        </>
      )
    case 'proud':
      return (
        <>
          {happyEyes}
          <path d="M43 56 Q50 61 57 56" {...stroke} />
        </>
      )
    case 'thinking':
      return (
        <>
          <circle cx="39" cy="46" r="4.5" fill={EYE} />
          <path d="M57 46 L65 46" {...stroke} />
          <path d="M44 58 L56 56" {...stroke} />
        </>
      )
    case 'worried':
      return (
        <>
          {roundEyes(4)}
          <path d="M34 39 L43 41" {...stroke} />
          <path d="M66 39 L57 41" {...stroke} />
          <path d="M43 59 Q46.5 56 50 59 Q53.5 62 57 59" {...stroke} />
        </>
      )
    case 'sad':
      return (
        <>
          {roundEyes(4)}
          <path d="M43 60 Q50 55 57 60" {...stroke} />
        </>
      )
    case 'wow':
      return (
        <>
          {roundEyes(5.5)}
          <circle cx="50" cy="58" r="3.5" fill={EYE} />
        </>
      )
    default: // happy
      return (
        <>
          {roundEyes()}
          <path d="M43 56 Q50 61 57 56" {...stroke} />
        </>
      )
  }
}

// Things Byte can wear (bought in the Gem Shop).
function Accessory({ id }) {
  switch (id) {
    case 'cap':
      return (
        <>
          <path d="M28 24 Q50 2 72 24 Z" fill="#7c3aed" stroke="#5b21b6" strokeWidth="2" />
          <path d="M66 22 L88 25 L70 27 Z" fill="#5b21b6" />
        </>
      )
    case 'crown':
      return <path d="M32 22 L34 6 L42 14 L50 3 L58 14 L66 6 L68 22 Z" fill="#facc15" stroke="#b45309" strokeWidth="2" strokeLinejoin="round" />
    case 'headphones':
      return (
        <>
          <path d="M16 46 Q16 10 50 10 Q84 10 84 46" stroke="#334155" strokeWidth="5" fill="none" />
          <rect x="10" y="38" width="12" height="20" rx="5" fill="#334155" />
          <rect x="78" y="38" width="12" height="20" rx="5" fill="#334155" />
        </>
      )
    case 'glasses':
      return (
        <>
          <rect x="31" y="39" width="16" height="13" rx="4" fill="none" stroke="#f8fafc" strokeWidth="2.5" />
          <rect x="53" y="39" width="16" height="13" rx="4" fill="none" stroke="#f8fafc" strokeWidth="2.5" />
          <path d="M47 44 L53 44" stroke="#f8fafc" strokeWidth="2.5" />
        </>
      )
    default:
      return null
  }
}

export default function Mascot({ className = 'w-10 h-10', title, mood = 'happy', color, accessory }) {
  const progress = useProgress()
  const bodyColor = MASCOT_COLORS[color ?? progress?.equipped?.color] ?? MASCOT_COLORS.teal
  const wearing = accessory ?? progress?.equipped?.accessory ?? 'none'
  const hatOn = wearing === 'cap' || wearing === 'crown'

  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {/* antenna (hidden under a hat) */}
      {!hatOn && (
        <>
          <line x1="50" y1="8" x2="50" y2="20" stroke={bodyColor.body} strokeWidth="4" strokeLinecap="round" />
          <circle cx="50" cy="7" r="5" fill="#f59e0b" />
        </>
      )}
      {/* shield body */}
      <path
        d="M20 24 L50 16 L80 24 L80 54 C80 74 50 88 50 88 C50 88 20 74 20 54 Z"
        fill={bodyColor.body}
        stroke={bodyColor.edge}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      {/* visor with the face */}
      <rect x="28" y="33" width="44" height="32" rx="12" fill="#0f172a" />
      <Face mood={mood} />
      <Accessory id={wearing} />
    </svg>
  )
}
