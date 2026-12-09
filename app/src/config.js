// App-wide settings. Change the name here and it changes everywhere.
// The final name (HackByte or ByteGuard) is not decided yet.
export const APP_NAME = 'ByteGuard'

// The six languages of the app. "code" is the standard language code.
export const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'tr', label: 'Türkçe' },
  { code: 'ru', label: 'Русский' },
  { code: 'fr', label: 'Français' },
  { code: 'de', label: 'Deutsch' },
  { code: 'es', label: 'Español' },
]

export const DEFAULT_LANGUAGE = 'en'

// Accounts and cloud saving need the small server in ../server.
// Build with VITE_API=off (static hosting such as Netlify) to run exactly like
// before: no accounts, progress only in this browser.
export const API_ENABLED = import.meta.env.VITE_API !== 'off'
