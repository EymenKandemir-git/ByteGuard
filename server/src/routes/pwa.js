// The app manifest and the PNG app icons, drawn from the learner's Byte look.
// Public on purpose: they depend only on two names from a fixed list (no
// personal data), and browsers fetch manifests without cookies.
import { Resvg } from '@resvg/resvg-js'
import { Router } from 'express'
import { byteSvg, byteVersion, sanitizeByte } from '../../../app/src/shared/byte/render.js'
import { buildManifest } from '../lib/manifest.js'

const r = Router()
const SIZES = new Set([180, 192, 512])
const TILE = '#0f172a'
const cache = new Map() // finished PNGs (at most 5 colours x 5 accessories x 4 files)

r.get('/manifest.webmanifest', (req, res) => {
  res
    .type('application/manifest+json')
    .set('Cache-Control', 'no-cache')
    .send(JSON.stringify(buildManifest({ color: req.query.c, accessory: req.query.a })))
})

r.get('/icon/:file', (req, res) => {
  const m = /^(\d+)(-maskable)?\.png$/.exec(req.params.file)
  const size = m && Number(m[1])
  if (!m || !SIZES.has(size) || (m[2] && size !== 512)) return res.status(404).json({ error: 'not_found' })
  const b = sanitizeByte({ color: req.query.c, accessory: req.query.a })
  const key = `${byteVersion(b)}:${req.params.file}`
  let png = cache.get(key)
  if (!png) {
    const options = m[2]
      ? { background: TILE, scale: 0.62 } // maskable: full square, Byte inside the safe zone
      : size === 180
        ? { background: TILE, scale: 0.8 } // Apple home screen: must not be see-through
        : {} // normal icons: see-through, like the files in app/public
    const svg = byteSvg({ ...b, size, ...options })
    png = new Resvg(svg, { fitTo: { mode: 'width', value: size } }).render().asPng()
    cache.set(key, png)
  }
  // The address contains v=<code of the look>, so a new look is a new address
  // and this picture can be kept for a year.
  res.type('png').set('Cache-Control', 'public, max-age=31536000, immutable').send(png)
})

export default r
