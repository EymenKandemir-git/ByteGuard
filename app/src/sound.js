// Short sound effects, made by the browser itself (Web Audio), so there are
// no sound files to download or license. Each sound is a few quick notes.

let context = null

function audio() {
  if (!context) context = new (window.AudioContext || window.webkitAudioContext)()
  if (context.state === 'suspended') context.resume()
  return context
}

// Plays notes one after another. Each note: [frequency in Hz, length in seconds].
function playNotes(notes, { type = 'sine', volume = 0.18, gap = 0 } = {}) {
  try {
    const ctx = audio()
    let start = ctx.currentTime
    for (const [frequency, length] of notes) {
      const oscillator = ctx.createOscillator()
      const gain = ctx.createGain()
      oscillator.type = type
      oscillator.frequency.value = frequency
      // Fade in and out quickly so notes don't "click".
      gain.gain.setValueAtTime(0, start)
      gain.gain.linearRampToValueAtTime(volume, start + 0.01)
      gain.gain.exponentialRampToValueAtTime(0.001, start + length)
      oscillator.connect(gain).connect(ctx.destination)
      oscillator.start(start)
      oscillator.stop(start + length)
      start += length + gap
    }
  } catch {
    // No audio available (old browser): stay silent.
  }
}

const SOUNDS = {
  correct: () => playNotes([[660, 0.09], [880, 0.16]], { type: 'triangle' }),
  wrong: () => playNotes([[220, 0.12], [180, 0.2]], { type: 'square', volume: 0.07 }),
  combo: () => playNotes([[660, 0.07], [880, 0.07], [1175, 0.16]], { type: 'triangle' }),
  complete: () => playNotes([[523, 0.12], [659, 0.12], [784, 0.12], [1047, 0.35]], { type: 'triangle', volume: 0.2 }),
  tap: () => playNotes([[1200, 0.03]], { type: 'sine', volume: 0.05 }),
  coin: () => playNotes([[988, 0.08], [1319, 0.22]], { type: 'square', volume: 0.06 }),
}

// play('correct') — does nothing when sound is switched off.
export function play(name, enabled) {
  if (enabled && SOUNDS[name]) SOUNDS[name]()
}
