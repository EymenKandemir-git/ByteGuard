// Keeps the learner's progress and Byte look in their account on the server.
//
// 1. After logging in it downloads the account's copy once. The server's copy
//    wins; a brand-new account instead adopts the progress already in this
//    browser (so nobody loses what they did before signing up).
// 2. Every time progress is saved in the browser, it is sent to the server
//    1.5 seconds later (several quick changes become one upload), and also
//    when the tab is hidden or closed.
// 3. A new Byte colour or accessory is sent almost at once.
// The server checks XP, gems and shop items in every save and may send back
// corrected values (it does not trust a browser that edited them).
// Nothing is ever sent before step 1 worked, so an empty browser can't
// overwrite a full account. Each save names the account version it was built
// on: if another device saved in between, the server says "conflict" and this
// browser combines both copies (sync/merge.js) instead of overwriting them.
// When the tab comes back into view, a newer copy from another device is
// downloaded. If the server can't be reached, the app keeps
// working with the copy in this browser.
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { api } from '../auth/api.js'
import { useAuth } from '../auth/AuthProvider.jsx'
import { API_ENABLED } from '../config.js'
import { useProgress } from '../progress.jsx'
import { setFlush } from './bus.js'
import { mergeProgress } from './merge.js'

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
  const [retryTick, setRetryTick] = useState(0)
  const ready = useRef(false) // true once the download worked; nothing is sent before that
  const skipNext = useRef(false) // the save caused by our own download is not sent back
  const lastSent = useRef(null)
  const byteSent = useRef('')
  const timer = useRef(null)
  const version = useRef(0) // the account version this browser's copy is built on
  const base = useRef(null) // the account's copy at that version (for combining)
  const queue = useRef(Promise.resolve()) // saves go out one after the other

  async function sendState(closing) {
    const raw = localStorage.getItem(KEY)
    if (!raw || raw === lastSent.current) return
    const state = JSON.parse(raw)
    let answer
    try {
      answer = await api('/me/state', { method: 'PUT', body: { state, baseVersion: version.current }, keepalive: closing && raw.length < KEEPALIVE_LIMIT })
    } catch (error) {
      if (error.status !== 409 || !error.body) throw error
      // Another device saved first: combine both copies. Restoring the combined
      // copy saves it in this browser, which sends it again (step 2).
      const merged = mergeProgress(base.current, state, error.body.state)
      version.current = error.body.version
      base.current = error.body.state
      latest.current.restore(merged)
      return
    }
    lastSent.current = raw
    version.current = answer.version
    base.current = answer.corrected ? { ...state, ...answer.corrected } : state
    // The server checks XP (server/src/lib/xp.js), gems and shop items
    // (server/src/lib/economy.js). If it had to correct them, this browser
    // takes the corrected values.
    if (answer.corrected) latest.current.update(answer.corrected)
  }
  const pushState = (closing = false) => {
    const run = queue.current.then(() => sendState(closing))
    queue.current = run.catch(() => {})
    return run
  }

  // Downloads the account's copy if another device saved a newer one, as long
  // as this browser has nothing waiting to be sent.
  async function pullNewer() {
    const raw = localStorage.getItem(KEY)
    if (!ready.current || raw !== lastSent.current) return
    const answer = await api('/me/state')
    if (!answer?.state || answer.version <= version.current || localStorage.getItem(KEY) !== raw) return
    version.current = answer.version
    base.current = answer.state
    skipNext.current = true
    latest.current.restore(answer.state)
  }

  // 1. Download once per login.
  useEffect(() => {
    ready.current = false
    if (!active) return
    let live = true
    ;(async () => {
      try {
        const [{ state, version: v }, byte] = await Promise.all([api('/me/state'), api('/byte')])
        if (!live) return
        const p = latest.current
        version.current = v ?? 0
        base.current = state
        if (state) {
          skipNext.current = true
          p.restore({ ...state, equipped: byte.equipped, owned: [...new Set([...(state.owned ?? []), ...byte.owned])] })
          byteSent.current = byteSig(byte.equipped.color, byte.equipped.accessory, [...new Set([...(state.owned ?? []), ...byte.owned])].join(','))
        } else {
          await pushState()
          await api('/byte', { method: 'PUT', body: { equipped: p.equipped } })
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
  }, [active, user?.id, retryTick]) // eslint-disable-line react-hooks/exhaustive-deps

  // Retry initial download automatically if the browser comes back online or visible.
  useEffect(() => {
    if (!active) return
    const retry = () => {
      if (!ready.current && document.visibilityState !== 'hidden') setRetryTick((n) => n + 1)
    }
    window.addEventListener('online', retry)
    document.addEventListener('visibilitychange', retry)
    return () => {
      window.removeEventListener('online', retry)
      document.removeEventListener('visibilitychange', retry)
    }
  }, [active])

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
      timer.current = setTimeout(() => {
        timer.current = null
        pushState().catch(() => {})
      }, 1500)
    }
    const onHide = () => {
      if (document.visibilityState === 'hidden' && ready.current) {
        clearTimeout(timer.current)
        timer.current = null
        pushState(true).catch(() => {})
      }
      if (document.visibilityState === 'visible') pullNewer().catch(() => {})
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
      // Progress first: a newly bought item is only "owned" on the server after the save that paid for it.
      clearTimeout(timer.current)
      pushState()
        .then(() => api('/byte', { method: 'PUT', body: { equipped: latest.current.equipped } }))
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
