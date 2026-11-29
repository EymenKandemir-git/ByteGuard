// A picture of the learner's progress to share (blueprint #48 and #49:
// shareable profile and one-click sharing with a preview image).
// The picture is drawn in the browser on a <canvas>; nothing is uploaded.
// Phones with a share menu get it there; computers download a PNG file.

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

// data: { app, name, rank, stats: [[label, value], ...], footer }
export async function makeShareCard(data) {
  await document.fonts?.ready
  const size = 1080
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  // Background: brand gradient with soft circles
  const gradient = ctx.createLinearGradient(0, 0, size, size)
  gradient.addColorStop(0, '#0f766e')
  gradient.addColorStop(1, '#14b8a6')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, size, size)
  ctx.fillStyle = 'rgba(255,255,255,0.08)'
  for (const [x, y, r] of [[900, 140, 220], [120, 980, 260], [1000, 900, 120]]) {
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.fillStyle = '#ffffff'
  ctx.font = '900 64px Nunito, sans-serif'
  ctx.fillText(data.app, 90, 150)
  ctx.font = '800 92px Nunito, sans-serif'
  ctx.fillText(data.name, 90, 300, size - 180)
  ctx.font = '700 46px Nunito, sans-serif'
  ctx.fillStyle = 'rgba(255,255,255,0.9)'
  ctx.fillText(data.rank, 90, 370, size - 180)

  // Stat tiles, two per row
  data.stats.slice(0, 4).forEach(([label, value], i) => {
    const x = 90 + (i % 2) * 460
    const y = 450 + Math.floor(i / 2) * 250
    ctx.fillStyle = 'rgba(255,255,255,0.16)'
    roundRect(ctx, x, y, 420, 210, 36)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.font = '900 96px Nunito, sans-serif'
    ctx.fillText(String(value), x + 40, y + 120, 340)
    ctx.font = '700 36px Nunito, sans-serif'
    ctx.fillText(label, x + 40, y + 175, 340)
  })

  ctx.font = '700 34px Nunito, sans-serif'
  ctx.fillStyle = 'rgba(255,255,255,0.85)'
  ctx.fillText(data.footer, 90, 1010, size - 180)

  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
}

// Share the picture if the device can, otherwise download it.
export async function shareOrDownload(blob, fileName, text) {
  const file = new File([blob], fileName, { type: 'image/png' })
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text })
      return 'shared'
    } catch {
      return 'cancelled'
    }
  }
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = fileName
  link.click()
  URL.revokeObjectURL(link.href)
  return 'downloaded'
}
