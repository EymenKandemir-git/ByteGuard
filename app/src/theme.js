// Light / dark theme.
// The first time, we follow the operating system's setting.
// After the learner presses the toggle, their choice is saved and used from then on.
// Shared across components (TopBar and SettingsPage stay in sync).
import { useEffect, useSyncExternalStore } from 'react'

const STORAGE_KEY = 'theme'
const listeners = new Set()

function detectTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // ignore storage errors
  }
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

let currentTheme = detectTheme()

function applyTheme(next) {
  currentTheme = next
  try {
    localStorage.setItem(STORAGE_KEY, next)
  } catch {
    // ignore storage errors
  }
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', next === 'dark')
  }
  for (const listener of listeners) listener()
}

export function useTheme() {
  const theme = useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => currentTheme,
  )

  // Ensure <html> has the class on first mount too.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  function setTheme(next) {
    if (next === 'light' || next === 'dark') applyTheme(next)
  }

  function toggleTheme() {
    applyTheme(currentTheme === 'dark' ? 'light' : 'dark')
  }

  return { theme, setTheme, toggleTheme }
}
