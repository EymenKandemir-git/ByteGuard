// The starting point: React draws <App /> inside <div id="root"> in index.html.
// I18nProvider (translations) and ProgressProvider (XP, streak, shields...)
// wrap everything so every component can use them.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { I18nProvider } from './i18n/I18nProvider.jsx'
import { ProgressProvider } from './progress.jsx'
import { SettingsProvider } from './settings.jsx'
import { APP_NAME } from './config.js'

document.title = APP_NAME

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <I18nProvider>
      <SettingsProvider>
        <ProgressProvider>
          <App />
        </ProgressProvider>
      </SettingsProvider>
    </I18nProvider>
  </StrictMode>,
)
