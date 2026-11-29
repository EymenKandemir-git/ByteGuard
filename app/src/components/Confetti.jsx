// A burst of confetti for celebrations, drawn on a <canvas>.
// Skipped completely when the learner prefers less motion.
import { useEffect, useRef } from 'react'
import { reducedMotion, useSettings } from '../settings.jsx'

const COLORS = ['#14b8a6', '#22c55e', '#f59e0b', '#7c3aed', '#0ea5e9', '#f43f5e']

export default function Confetti({ pieces = 140, duration = 2600 }) {
  const canvasRef = useRef(null)
  const settings = useSettings()
  const skip = reducedMotion(settings)

  useEffect(() => {
    if (skip) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const width = (canvas.width = window.innerWidth)
    const height = (canvas.height = window.innerHeight)

    // Every piece starts near the top middle and flies outwards, then falls.
    const parts = Array.from({ length: pieces }, () => ({
      x: width / 2 + (Math.random() - 0.5) * width * 0.3,
      y: height * 0.25,
      vx: (Math.random() - 0.5) * 14,
      vy: -Math.random() * 12 - 4,
      size: Math.random() * 7 + 5,
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.3,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    }))

    const started = performance.now()
    let frame
    function draw(now) {
      const elapsed = now - started
      ctx.clearRect(0, 0, width, height)
      ctx.globalAlpha = Math.max(0, 1 - elapsed / duration)
      for (const p of parts) {
        p.vy += 0.35 // gravity
        p.vx *= 0.99
        p.x += p.vx
        p.y += p.vy
        p.rotation += p.spin
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rotation)
        ctx.fillStyle = p.color
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2)
        ctx.restore()
      }
      if (elapsed < duration) frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [skip, pieces, duration])

  if (skip) return null
  return <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-50" aria-hidden="true" />
}
