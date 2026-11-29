// "Byte", the shield robot mascot, drawn as an SVG (shapes described in code),
// so it stays sharp at any size and needs no image file.

export default function Mascot({ className = 'w-10 h-10', title }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {/* antenna */}
      <line x1="50" y1="8" x2="50" y2="20" stroke="#14b8a6" strokeWidth="4" strokeLinecap="round" />
      <circle cx="50" cy="7" r="5" fill="#f59e0b" />
      {/* shield body */}
      <path
        d="M20 24 L50 16 L80 24 L80 54 C80 74 50 88 50 88 C50 88 20 74 20 54 Z"
        fill="#14b8a6"
        stroke="#0f766e"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      {/* visor */}
      <rect x="28" y="33" width="44" height="32" rx="12" fill="#0f172a" />
      {/* eyes and smile */}
      <circle cx="39" cy="46" r="4.5" fill="#22c55e" />
      <circle cx="61" cy="46" r="4.5" fill="#22c55e" />
      <path d="M43 56 Q50 61 57 56" stroke="#22c55e" strokeWidth="3" strokeLinecap="round" fill="none" />
    </svg>
  )
}
