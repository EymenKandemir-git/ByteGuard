// "Byte", the shield robot mascot, drawn as an SVG (shapes described in code),
// so it stays sharp at any size and needs no image file.
//
// mood:  how Byte looks (happy, cheer, proud, thinking, worried, sad, wow)
// Byte also wears the colour and accessory the learner equipped in the shop.
//
// The drawing itself lives in shared/byte/render.js, so the tab icon and the
// app icon (made on the server) always look exactly like this one.
import { useMemo } from 'react'
import { useProgress } from '../progress.jsx'
import { BYTE_COLORS, byteInner, sanitizeByte } from '../shared/byte/render.js'

export const MASCOT_COLORS = BYTE_COLORS

export default function Mascot({ className = 'w-10 h-10', title, mood = 'happy', color, accessory }) {
  const equipped = useProgress()?.equipped
  const { color: c, accessory: a } = sanitizeByte({ color: color ?? equipped?.color, accessory: accessory ?? equipped?.accessory })
  // Safe: byteInner() only puts out fixed shapes built from names on a fixed list.
  const html = useMemo(() => byteInner({ color: c, accessory: a, mood }), [c, a, mood])

  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
