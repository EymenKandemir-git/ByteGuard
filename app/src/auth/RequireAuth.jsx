// Guards the pages: without a log-in you are sent to /login (and brought back
// afterwards). Right after logging in it waits a moment until the account's
// progress has been downloaded, so nobody sees an empty profile first.
import { Navigate, Outlet, useLocation } from 'react-router'
import Mascot from '../components/Mascot.jsx'
import { API_ENABLED } from '../config.js'
import { useSync } from '../sync/CloudSync.jsx'
import { useAuth } from './AuthProvider.jsx'

export default function RequireAuth() {
  const { status } = useAuth()
  const { ready } = useSync()
  const location = useLocation()

  if (!API_ENABLED) return <Outlet /> // no server: no accounts, as before
  if (status === 'loading' || (status === 'authenticated' && !ready)) {
    return (
      <div className="grid min-h-screen place-items-center" aria-busy="true">
        <Mascot className="h-16 w-16 animate-float" mood="thinking" />
      </div>
    )
  }
  if (status === 'anonymous') return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  return <Outlet />
}
