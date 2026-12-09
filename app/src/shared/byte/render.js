// Byte renderer: the ONE place that knows how Byte is drawn.
// Plain JavaScript with no imports (no React, no browser features), so the same
// file works in the browser (the <Mascot> picture, the tab icon) and on the
// server (the PNG app icons). Shapes are the ones Mascot.jsx always used.
export const RENDER_VERSION = 1 // raise this when the drawing changes: every cached icon is refreshed

export const BYTE_COLORS = {
  teal: { body: '#14b8a6', edge: '#0f766e' },
  violet: { body: '#8b5cf6', edge: '#5b21b6' },
  amber: { body: '#f59e0b', edge: '#b45309' },
  rose: { body: '#f43f5e', edge: '#be123c' },
  sky: { body: '#0ea5e9', edge: '#0369a1' },
}
export const BYTE_ACCESSORIES = ['none', 'glasses', 'cap', 'headphones', 'crown']
export const BYTE_MOODS = ['happy', 'cheer', 'proud', 'thinking', 'worried', 'sad', 'wow']
export const DEFAULT_BYTE = { color: 'teal', accessory: 'none' }

const EYE = '#22c55e'
const S = `stroke="${EYE}" stroke-width="3" stroke-linecap="round" fill="none"`

// Anything not on the list becomes the default. This is also the safety check,
// because the result is put into HTML and into web addresses.
export function sanitizeByte(input = {}) {
  const value = input ?? {}
  return {
    color: Object.hasOwn(BYTE_COLORS, value.color) ? value.color : DEFAULT_BYTE.color,
    accessory: BYTE_ACCESSORIES.includes(value.accessory) ? value.accessory : DEFAULT_BYTE.accessory,
  }
}

const eyes = (r = 4.5) => `<circle cx="39" cy="46" r="${r}" fill="${EYE}"/><circle cx="61" cy="46" r="${r}" fill="${EYE}"/>`
const happyEyes = `<path d="M35 47 Q39 42 43 47" ${S}/><path d="M57 47 Q61 42 65 47" ${S}/>`

// Eyes and mouth for each mood.
const FACES = {
  happy: () => `${eyes()}<path d="M43 56 Q50 61 57 56" ${S}/>`,
  cheer: () => `${happyEyes}<path d="M42 54 Q50 64 58 54 Z" fill="${EYE}"/>`,
  proud: () => `${happyEyes}<path d="M43 56 Q50 61 57 56" ${S}/>`,
  thinking: () => `<circle cx="39" cy="46" r="4.5" fill="${EYE}"/><path d="M57 46 L65 46" ${S}/><path d="M44 58 L56 56" ${S}/>`,
  worried: () =>
    `${eyes(4)}<path d="M34 39 L43 41" ${S}/><path d="M66 39 L57 41" ${S}/><path d="M43 59 Q46.5 56 50 59 Q53.5 62 57 59" ${S}/>`,
  sad: () => `${eyes(4)}<path d="M43 60 Q50 55 57 60" ${S}/>`,
  wow: () => `${eyes(5.5)}<circle cx="50" cy="58" r="3.5" fill="${EYE}"/>`,
}

// Things Byte can wear (bought in the Gem Shop).
const ACCESSORIES = {
  none: () => '',
  cap: () => '<path d="M28 24 Q50 2 72 24 Z" fill="#7c3aed" stroke="#5b21b6" stroke-width="2"/><path d="M66 22 L88 25 L70 27 Z" fill="#5b21b6"/>',
  crown: () =>
    '<path d="M32 22 L34 6 L42 14 L50 3 L58 14 L66 6 L68 22 Z" fill="#facc15" stroke="#b45309" stroke-width="2" stroke-linejoin="round"/>',
  headphones: () =>
    '<path d="M16 46 Q16 10 50 10 Q84 10 84 46" stroke="#334155" stroke-width="5" fill="none"/><rect x="10" y="38" width="12" height="20" rx="5" fill="#334155"/><rect x="78" y="38" width="12" height="20" rx="5" fill="#334155"/>',
  glasses: () =>
    '<rect x="31" y="39" width="16" height="13" rx="4" fill="none" stroke="#f8fafc" stroke-width="2.5"/><rect x="53" y="39" width="16" height="13" rx="4" fill="none" stroke="#f8fafc" stroke-width="2.5"/><path d="M47 44 L53 44" stroke="#f8fafc" stroke-width="2.5"/>',
}

// The drawing in a 100 x 100 box, without the outer <svg> tag.
export function byteInner({ color, accessory, mood = 'happy' } = {}) {
  const c = sanitizeByte({ color, accessory })
  const pal = BYTE_COLORS[c.color]
  const hat = c.accessory === 'cap' || c.accessory === 'crown'
  // The antenna is hidden under a hat.
  const antenna = hat
    ? ''
    : `<line x1="50" y1="8" x2="50" y2="20" stroke="${pal.body}" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="7" r="5" fill="#f59e0b"/>`
  return (
    antenna +
    `<path d="M20 24 L50 16 L80 24 L80 54 C80 74 50 88 50 88 C50 88 20 74 20 54 Z" fill="${pal.body}" stroke="${pal.edge}" stroke-width="4" stroke-linejoin="round"/>` +
    '<rect x="28" y="33" width="44" height="32" rx="12" fill="#0f172a"/>' +
    (Object.hasOwn(FACES, mood) ? FACES[mood] : FACES.happy)() +
    ACCESSORIES[c.accessory]()
  )
}

// A complete SVG file as text.
// background: a colour drawn as a square behind Byte (app icons); leave out for see-through.
// scale:      how much of the square Byte fills (1 = all of it). "Maskable" icons need 0.62 or less.
// radius:     corner rounding of the square (0 = sharp corners, needed for maskable icons).
export function byteSvg({ color, accessory, mood = 'happy', size, background, scale = 1, radius = 0 } = {}) {
  const dim = size ? ` width="${Number(size)}" height="${Number(size)}"` : ''
  const off = (100 - 100 * scale) / 2
  const tile = background ? `<rect width="100" height="100" rx="${Number(radius)}" fill="${background}"/>` : ''
  const art = byteInner({ color, accessory, mood })
  const body = scale === 1 ? art : `<g transform="translate(${off} ${off + 2 * scale}) scale(${scale})">${art}</g>`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"${dim}>${tile}${body}</svg>`
}

// A short code for one look: the same look always gives the same code, a new
// look gives a new one. Added to icon addresses so browsers fetch the new picture.
export function byteVersion(input) {
  const c = sanitizeByte(input)
  const text = `${RENDER_VERSION}:${c.color}:${c.accessory}`
  let h = 5381
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) >>> 0
  return h.toString(36)
}
