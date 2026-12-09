// Keeps the learner's progress and Byte look in their account on the server.
//
// 1. After logging in it downloads the account's copy once. The server's copy
//    wins; a brand-new account instead adopts the progress already in this
//    browser (so nobody loses what they did before signing up).
// 2. Every time progress is saved in the browser, it is sent to the server
//    1.5 seconds later (several quick changes become one upload), and also
//    when the tab is hidden or closed.
// 3. A new Byte colour or accessory is sent almost at once.
// Nothing is ever sent before step 1 worked, so an empty browser can't
// overwrite a full account. If the server can't be reached, the app keeps
// working with the copy in this browser.
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { api } from '../auth/api.js'
import { useAuth } from '../auth/AuthProvider.jsx'
import { API_ENABLED } from '../config.js'
import { useProgress } from '../progress.jsx'
import { setFlush } from './bus.js'

const KEY = 'progress-v1'
const KEEPALIVE_LIMIT = 60_000 // browsers only allow small uploads while a page closes
const byteSig = (color, accessory, owned) => `${color}|${accessory}|${owned}`

const SyncContext = createContext({ ready: true })
// ready: false while the account's copy is still being downloaded (pages wait for it).
export const useSync = () => useContext(SyncContext)

export function CloudSyncProvider({ children }) {
  const { status, user, offline } = useAuth()
  const progress = useProgress()
  const latest = useRef(progress)
  useEffect(() => {
    latest.current = progress
  })
  const active = API_ENABLED && status === 'authenticated' && !offline

  const [pulledFor, setPulledFor] = useState(null) // the user whose copy was downloaded (or tried)
  const ready = useRef(false) // true once the download worked; nothing is sent before that
  const skipNext = useRef(false) // the save caused by our own download is not sent back
  const lastSent = useRef(null)
  const byteSent = useRef('')
  const timer = useRef(null)

  async function pushState(closing = false) {
    const raw = localStorage.getItem(KEY)
    if (!raw || raw === lastSent.current) return
    await api('/me/state', { method: 'PUT', body: { state: JSON.parse(raw) }, keepalive: closing && raw.length < KEEPALIVE_LIMIT })
    lastSent.current = raw
  }

  // 1. Download once per login.
  useEffect(() => {
    ready.current = false
    if (!active) return
    let live = true
    ;(async () => {
      try {
        const [{ state }, byte] = await Promise.all([api('/me/state'), api('/byte')])
        if (!live) return
        const p = latest.current
        if (state) {
          skipNext.current = true
          p.restore({ ...state, equipped: byte.equipped, owned: [...new Set([...(state.owned ?? []), ...byte.owned])] })
          byteSent.current = byteSig(byte.equipped.color, byte.equipped.accessory, [...new Set([...(state.owned ?? []), ...byte.owned])].join(','))
        } else {
          await pushState()
          await api('/byte', { method: 'PUT', body: { equipped: p.equipped, owned: p.owned } })
            .then(() => {
              byteSent.current = byteSig(p.equipped.color, p.equipped.accessory, p.owned.join(','))
            })
            .catch(() => {})
        }
        ready.current = true
      } catch {
        // Server hiccup: stay with this browser's copy; the next visit tries again.
      } finally {
        if (live) setPulledFor(user.id)
      }
    })()
    return () => {
      live = false
    }
  }, [active, user?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  // 2. Send progress after it is saved in the browser, and when the tab is hidden.
  useEffect(() => {
    if (!active) return
    const onSaved = () => {
      if (!ready.current) return
      if (skipNext.current) {
        skipNext.current = false
        lastSent.current = localStorage.getItem(KEY)
        return
      }
      clearTimeout(timer.current)
      timer.current = setTimeout(() => pushState().catch(() => {}), 1500)
    }
    const onHide = () => {
      if (document.visibilityState === 'hidden' && ready.current) {
        clearTimeout(timer.current)
        pushState(true).catch(() => {})
      }
    }
    window.addEventListener('progress-saved', onSaved)
    document.addEventListener('visibilitychange', onHide)
    setFlush(async () => {
      clearTimeout(timer.current)
      if (ready.current) await pushState()
    })
    return () => {
      window.removeEventListener('progress-saved', onSaved)
      document.removeEventListener('visibilitychange', onHide)
      clearTimeout(timer.current)
      setFlush(null)
    }
  }, [active]) // eslint-disable-line react-hooks/exhaustive-deps

  // 3. Send the Byte look soon after a change in the shop.
  const { color, accessory } = progress.equipped
  const owned = progress.owned.join(',')
  useEffect(() => {
    if (!active || !ready.current) return
    const sig = byteSig(color, accessory, owned)
    if (sig === byteSent.current) return
    const id = setTimeout(() => {
      api('/byte', { method: 'PUT', body: { equipped: { color, accessory }, owned: owned.split(',') } })
        .then(() => {
          byteSent.current = sig
        })
        .catch(() => {})
    }, 400)
    return () => clearTimeout(id)
  }, [active, color, accessory, owned, pulledFor])

  const value = { ready: !active || pulledFor === user?.id }
  return <SyncContext.Provider value={value}>{children}</SyncContext.Provider>
}
