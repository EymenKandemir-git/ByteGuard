// The starting point: React draws <App /> inside <div id="root"> in index.html.
// I18nProvider (translations), AuthProvider (who is logged in) and
// ProgressProvider (XP, streak, shields...) wrap everything so every component
// can use them. CloudSyncProvider saves progress to the account; ByteIconSync
// keeps the tab icon and app icon looking like the learner's Byte.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import { AuthProvider } from './auth/AuthProvider.jsx'
import { PendingRecoveryCode } from './auth/RecoveryCode.jsx'
import ByteIconSync from './byte/ByteIconSync.jsx'
import { CloudSyncProvider } from './sync/CloudSync.jsx'
import { I18nProvider } from './i18n/I18nProvider.jsx'
import { ProgressProvider } from './progress.jsx'
import { SettingsProvider } from './settings.jsx'
import { APP_NAME } from './config.js'

document.title = APP_NAME

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <I18nProvider>
        <SettingsProvider>
          <AuthProvider>
            <ProgressProvider>
              <CloudSyncProvider>
                <App />
              </CloudSyncProvider>
              <ByteIconSync />
              <PendingRecoveryCode />
            </ProgressProvider>
          </AuthProvider>
        </SettingsProvider>
      </I18nProvider>
    </ErrorBoundary>
  </StrictMode>,
)
