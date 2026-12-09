// Makes the browser-tab icon (favicon), the Apple home-screen icon and the app
// manifest show the learner's own Byte. It draws nothing on the page; it only
// swaps <link> tags in <head> whenever Byte's colour or accessory changes.
//
// The fixed icons in index.html are only used for the very first moment.
// Tags are removed and added again (not edited), because browsers, Safari
// especially, notice a new tag more reliably than a changed one.
import { useEffect } from 'react'
import { useAuth } from '../auth/AuthProvider.jsx'
import { API_ENABLED } from '../config.js'
import { useProgress } from '../progress.jsx'
import { byteSvg, byteVersion, sanitizeByte } from '../shared/byte/render.js'

const TILE = '#0f172a'
const svgUrl = (svg) => `data:image/svg+xml,${encodeURIComponent(svg)}`

function putLink(id, rel, attrs) {
  document.getElementById(id)?.remove()
  const el = document.createElement('link')
  el.id = id
  el.rel = rel
  el.dataset.byte = '1'
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value)
  document.head.appendChild(el)
}

// Turns an SVG into a PNG picture (Safari does not use SVG tab icons).
function toPng(svg, size) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = size
      canvas.getContext('2d').drawImage(img, 0, 0, size, size)
      resolve(canvas.toDataURL('image/png'))
    }
    img.onerror = reject
    img.src = svgUrl(svg)
  })
}

export default function ByteIconSync() {
  const { equipped } = useProgress()
  const { status, offline } = useAuth()
  const { color, accessory } = sanitizeByte(equipped)
  // The server makes the PNG app icons; without it the browser makes them.
  const hasApi = API_ENABLED && status === 'authenticated' && !offline

  useEffect(() => {
    let live = true
    const b = { color, accessory }
    const q = `c=${color}&a=${accessory}&v=${byteVersion(b)}`

    document.querySelectorAll('link[rel~="icon"]:not([data-byte])').forEach((el) => el.remove())
    document.querySelector('link[rel="apple-touch-icon"]:not([data-byte])')?.remove()

    const svg = byteSvg(b)
    putLink('byte-icon-svg', 'icon', { type: 'image/svg+xml', sizes: 'any', href: svgUrl(svg) })

    const touch = byteSvg({ ...b, size: 180, background: TILE, scale: 0.8 }) // iPhones fill see-through parts with black
    Promise.all([toPng(svg, 32), toPng(touch, 180)])
      .then(([favicon, touchPng]) => {
        if (!live) return
        putLink('byte-icon-png', 'icon', { type: 'image/png', sizes: '32x32', href: favicon })
        putLink('byte-apple-icon', 'apple-touch-icon', { href: hasApi ? `/api/pwa/icon/180.png?${q}` : touchPng })
      })
      .catch(() => {}) // drawing can fail in unusual browsers; the SVG icon is already set

    if (hasApi) {
      const manifest = document.querySelector('link[rel="manifest"]')
      if (manifest) manifest.href = `/api/pwa/manifest.webmanifest?${q}`
      else putLink('byte-manifest', 'manifest', { href: `/api/pwa/manifest.webmanifest?${q}` })
    }
    return () => {
      live = false
    }
  }, [color, accessory, hasApi])

  return null
}
