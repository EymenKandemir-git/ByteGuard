// Light / dark theme.
// The first time, we follow the operating system's setting.
// After the learner presses the toggle, their choice is saved and used from then on.

import { useEffect, useState } from 'react'

const STORAGE_KEY = 'theme'

function detectTheme() {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved === 'light' || saved === 'dark') return saved
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function useTheme() {
  const [theme, setTheme] = useState(detectTheme)

  // Adding the class "dark" to <html> switches every dark: style in Tailwind.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark'
    localStorage.setItem(STORAGE_KEY, next)
    setTheme(next)
  }

  return { theme, toggleTheme }
}
