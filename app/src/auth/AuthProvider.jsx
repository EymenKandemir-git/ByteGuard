// Who is logged in. Three states:
//   loading        checking with the server (first moment after opening the app)
//   authenticated  logged in (offline: true when the server can't be reached but
//                  this browser was logged in before, so the app keeps working)
//   anonymous      not logged in
// Without the server (VITE_API=off) everyone is "anonymous" and nothing changes.
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { API_ENABLED } from '../config.js'
import { flush } from '../sync/bus.js'
import { api } from './api.js'

const CACHE_KEY = 'bg-user'
const PROGRESS_KEY = 'progress-v1'
// Which account the progress saved in this browser belongs to (none = made
// before logging in, which the first account to log in adopts).
const OWNER_KEY = 'progress-owner'
// A new recovery code waits here until the learner confirms they saved it
// (it survives the page restarting, which can happen right after logging in).
export const PENDING_RECOVERY_KEY = 'bg-recovery-pending'
const AuthContext = createContext(null)

// Remembers the logged-in user. Returns false when this browser still holds
// another account's progress: it is removed and the page restarts empty.
function claimProgress(user) {
  localStorage.setItem(CACHE_KEY, JSON.stringify(user))
  const owner = localStorage.getItem(OWNER_KEY)
  localStorage.setItem(OWNER_KEY, String(user.id))
  if (owner && owner !== String(user.id)) {
    localStorage.removeItem(PROGRESS_KEY)
    window.location.reload()
    return false
  }
  return true
}

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY))
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [state, setState] = useState(() =>
    API_ENABLED ? { status: 'loading', user: null, offline: false } : { status: 'anonymous', user: null, offline: false },
  )

  useEffect(() => {
    if (!API_ENABLED) return
    let live = true
    api('/auth/me')
      .then(({ user }) => {
        if (!live || !claimProgress(user)) return
        setState({ status: 'authenticated', user, offline: false })
      })
      .catch((error) => {
        if (!live) return
        if (error.status === 401) {
          localStorage.removeItem(CACHE_KEY)
          setState({ status: 'anonymous', user: null, offline: false })
        } else {
          const user = readCache()
          setState(user ? { status: 'authenticated', user, offline: true } : { status: 'anonymous', user: null, offline: false })
        }
      })
    return () => {
      live = false
    }
  }, [])

  // If the app started offline, re-check the session automatically when back online.
  useEffect(() => {
    if (!API_ENABLED || !state.offline) return
    const onOnline = () => {
      api('/auth/me')
        .then(({ user }) => {
          if (claimProgress(user)) setState({ status: 'authenticated', user, offline: false })
        })
        .catch(() => {})
    }
    window.addEventListener('online', onOnline)
    return () => window.removeEventListener('online', onOnline)
  }, [state.offline])

  const value = useMemo(() => {
    const finish = ({ user, recoveryCode }) => {
      if (recoveryCode) {
        sessionStorage.setItem(PENDING_RECOVERY_KEY, recoveryCode)
        window.dispatchEvent(new Event('bg-recovery'))
      }
      if (claimProgress(user)) setState({ status: 'authenticated', user, offline: false })
      return user
    }
    // Reads the account again (for example after making a recovery code).
    const refresh = () =>
      api('/auth/me').then(({ user }) => {
        localStorage.setItem(CACHE_KEY, JSON.stringify(user))
        setState((current) => ({ ...current, user }))
        return user
      })
    return {
      ...state,
      signup: (body) => api('/auth/signup', { method: 'POST', body }).then(finish),
      login: (body) => api('/auth/login', { method: 'POST', body }).then(finish),
      // Forgot password: e-mail + recovery code + new password. Logs in.
      recover: (body) => api('/auth/recover', { method: 'POST', body }).then(finish),
      // The page an e-mailed reset link opens: { token, newPassword }. Logs in.
      resetWithLink: (body) => api('/auth/reset-link', { method: 'POST', body }).then(finish),
      changePassword: (body) => api('/auth/password', { method: 'POST', body }),
      // A new recovery code (needs the password); the caller shows it.
      newRecoveryCode: (password) =>
        api('/auth/recovery-code', { method: 'POST', body: { password } }).then(async ({ recoveryCode }) => {
          await refresh().catch(() => {})
          return recoveryCode
        }),
      isAdmin: state.user?.role === 'admin',
      async logout() {
        await flush().catch(() => {}) // send unsaved progress first
        await api('/auth/logout', { method: 'POST' }).catch(() => {})
        localStorage.removeItem(CACHE_KEY)
        localStorage.removeItem(PROGRESS_KEY) // the next person must not see this progress
        localStorage.removeItem(OWNER_KEY)
        window.location.hash = '#/login'
        window.location.reload() // starts every part of the app fresh
      },
    }
  }, [state])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
