// "Install app" support.
//
// Chrome, Edge and Android browsers fire a "beforeinstallprompt" event when the
// app can be installed. We keep that event and show our own "Install app"
// button; clicking it opens the browser's install window.
// Safari (iPhone/iPad) has no such event: there, people use Share → "Add to
// Home Screen" instead, so the button simply doesn't appear.

import { useEffect, useState } from 'react'

let savedPrompt = null
const listeners = new Set()
const notify = () => listeners.forEach((listener) => listener())

// The event can fire before React has drawn anything, so listen right away.
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault() // stop the browser's own mini banner; we show a button
  savedPrompt = event
  notify()
})
window.addEventListener('appinstalled', () => {
  savedPrompt = null
  notify()
})

export function useInstallPrompt() {
  const [canInstall, setCanInstall] = useState(Boolean(savedPrompt))

  useEffect(() => {
    const update = () => setCanInstall(Boolean(savedPrompt))
    listeners.add(update)
    return () => listeners.delete(update)
  }, [])

  async function install() {
    if (!savedPrompt) return
    savedPrompt.prompt()
    await savedPrompt.userChoice // the learner chose "Install" or "Cancel"
    savedPrompt = null // a saved prompt can only be used once
    notify()
  }

  return { canInstall, install }
}
